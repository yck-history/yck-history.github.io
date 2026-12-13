/* 歷史研習室 — 政治漫畫動畫室（16 幅公有領域真圖 ＋ 8 幅原創復古版畫・活體微動 ＋ 指圖自動評分特訓） */
(function () {
  'use strict';

  const STORAGE_KEY = 'hl_cartoons_v1';
  const ERAS = [
    { id: 'all', label: '全部課題' },
    { id: 'wwi', label: '一戰背景與爆發' },
    { id: 'interwar', label: '戰間期與二戰' },
    { id: 'postwar', label: '戰後秩序與衝突' },
    { id: 'coldwar', label: '冷戰對峙與危機' },
    { id: 'europe', label: '歐洲經濟統合' },
    { id: 'eastasia', label: '東亞現代化（中・港・日）' }
  ];

  let eraFilter = 'all';
  let sourceFilter = 'all'; // 'all' | 'archival' | 'original'
  let activeId = null;     // null = gallery view, string = studio view
  let panelMode = 'explore'; // 'explore' | 'quiz'
  let activeHotspotId = null;
  let isPaused = false;
  let showPins = true;
  let animKey = 0;

  // Quiz state for active cartoon
  let quiz = null; // { idx, answers: [], startedAt, finished }

  function safeEsc(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function getCatalog() {
    return Array.isArray(window.HL_CARTOONS_DATA) ? window.HL_CARTOONS_DATA : [];
  }

  function getById(id) {
    return getCatalog().find(c => c.id === id) || null;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
    } catch {}
  }

  function recordCartoonScore(c, score, total, durationSec, wrongSummary) {
    const prog = loadProgress();
    const prev = prog[c.id] || { best: 0, total, attempts: 0 };
    prog[c.id] = {
      best: Math.max(prev.best || 0, score),
      last: score,
      total,
      attempts: (prev.attempts || 0) + 1,
      updatedAt: new Date().toISOString()
    };
    saveProgress(prog);

    const pct = Math.round((score / Math.max(1, total)) * 100);
    if (window.HLDrill && typeof window.HLDrill.recordExternalQuiz === 'function') {
      window.HLDrill.recordExternalQuiz({
        mode: 'cartoon',
        topic: c.studyTopic || 'wars',
        score,
        total,
        pct,
        durationSec,
        wrongSummary: wrongSummary || `${c.shortTitle}（${score}/${total}）`
      });
    }
  }

  function startQuizFor(c) {
    panelMode = 'quiz';
    quiz = {
      idx: 0,
      answers: [],
      startedAt: Date.now(),
      finished: false
    };
    const firstQ = c.questions && c.questions[0];
    if (firstQ && firstQ.focusId) activeHotspotId = firstQ.focusId;
    render();
  }

  function openCartoon(id, startQuiz) {
    const c = getById(id);
    if (!c) return;
    activeId = c.id;
    isPaused = false;
    showPins = true;
    activeHotspotId = (c.hotspots && c.hotspots[0] && c.hotspots[0].id) || null;
    if (startQuiz) {
      panelMode = 'quiz';
      quiz = { idx: 0, answers: [], startedAt: Date.now(), finished: false };
      if (c.questions && c.questions[0] && c.questions[0].focusId) {
        activeHotspotId = c.questions[0].focusId;
      }
    } else {
      panelMode = 'explore';
      quiz = null;
    }
    if (typeof go === 'function') {
      go('cartoons');
    } else {
      view = 'cartoons';
      if (typeof render === 'function') render();
    }
  }

  // Render ambient living-ink FX overlays (smoke puffs, steam, burning spark)
  function renderFx(fxList) {
    if (!Array.isArray(fxList) || !fxList.length) return '';
    let out = '';
    for (const fx of fxList) {
      if (fx === 'smoke_bridge') {
        out += `<span class="cp-fx-puff" style="left:82%;top:11%;animation-delay:0s"></span>
                <span class="cp-fx-puff" style="left:83.5%;top:9%;animation-delay:1.1s"></span>
                <span class="cp-fx-puff" style="left:81%;top:10%;animation-delay:2.2s"></span>`;
      } else if (fx === 'smoke_castro') {
        out += `<span class="cp-fx-puff" style="left:53%;top:16%;animation-delay:0s"></span>
                <span class="cp-fx-puff" style="left:56%;top:13%;animation-delay:1.1s"></span>
                <span class="cp-fx-puff" style="left:58%;top:11%;animation-delay:2.2s"></span>`;
      } else if (fx === 'steam') {
        out += `<span class="cp-fx-puff" style="left:16%;top:53%;animation-delay:0s"></span>
                <span class="cp-fx-puff" style="left:84%;top:52%;animation-delay:0.9s"></span>
                <span class="cp-fx-puff" style="left:50%;top:49%;animation-delay:1.8s"></span>`;
      } else if (fx === 'spark_fuse') {
        out += `<span class="cp-fx-spark" style="left:78.5%;top:62.5%"></span>
                <span class="cp-fx-puff" style="left:79%;top:58%;animation-delay:0.3s"></span>
                <span class="cp-fx-puff" style="left:80%;top:54%;animation-delay:1.6s"></span>`;
      } else if (fx === 'spark_nuke') {
        out += `<span class="cp-fx-spark" style="left:50.6%;top:57.5%"></span>`;
      } else if (fx === 'smoke_train') {
        out += `<span class="cp-fx-puff" style="left:24%;top:26%;animation-delay:0s"></span>
                <span class="cp-fx-puff" style="left:32%;top:22%;animation-delay:1.0s"></span>
                <span class="cp-fx-puff" style="left:41%;top:19%;animation-delay:2.1s"></span>`;
      } else if (fx === 'smoke_tank') {
        out += `<span class="cp-fx-puff" style="left:39%;top:31%;animation-delay:0s"></span>
                <span class="cp-fx-puff" style="left:31%;top:25%;animation-delay:1.0s"></span>
                <span class="cp-fx-puff" style="left:22%;top:20%;animation-delay:2.0s"></span>`;
      } else if (fx === 'smoke_hk') {
        out += `<span class="cp-fx-puff" style="left:13%;top:39%;animation-delay:0s"></span>
                <span class="cp-fx-puff" style="left:16%;top:36%;animation-delay:1.3s"></span>`;
      }
    }
    return out;
  }

  // Render Gallery View (All 24 Cartoons: 16 Public Domain + 8 Original Woodcuts)
  function renderGallery() {
    const list = getCatalog();
    const prog = loadProgress();
    const archivalCnt = list.filter(c => c.sourceKind !== 'original').length;
    const originalCnt = list.filter(c => c.sourceKind === 'original').length;

    const bySource = sourceFilter === 'all'
      ? list
      : list.filter(c => sourceFilter === 'original' ? c.sourceKind === 'original' : c.sourceKind !== 'original');
    const filtered = eraFilter === 'all' ? bySource : bySource.filter(c => c.era === eraFilter);

    const totalQs = list.reduce((s, c) => s + (c.questions ? c.questions.length : 0), 0);
    const completedCount = list.filter(c => prog[c.id] && prog[c.id].best >= (c.questions ? c.questions.length : 3)).length;
    const attemptedCount = list.filter(c => prog[c.id] && prog[c.id].attempts > 0).length;

    const eraCounts = {};
    for (const e of ERAS) {
      eraCounts[e.id] = e.id === 'all' ? bySource.length : bySource.filter(c => c.era === e.id).length;
    }

    return `
      <section class="cp-hero">
        <div>
          <div class="cp-hero-badges">
            <span class="cp-badge gold">✨ 原畫拆層・活體微動</span>
            <span class="cp-badge">📜 ${archivalCnt} 幅公有領域歷史真圖</span>
            <span class="cp-badge">🖋️ ${originalCnt} 幅常考課題原創復古版畫</span>
          </div>
          <h1>🎞️ 政治漫畫動畫室</h1>
          <p>混搭收錄 <strong>${archivalCnt} 幅公有領域真實歷史漫畫</strong> 與 <strong>${originalCnt} 幅原創復古銅版畫</strong>，全面覆蓋 HKDSE 兩次大戰、戰後秩序、冷戰、歐洲統合及中港日現代化核心考點；每幅皆設活體微動、特徵拆解及「紅箭頭指圖」自動計分練習。</p>
        </div>
        <div class="cp-hero-stats">
          <div class="cp-stat-pill"><b>${list.length}</b><small>幅活體漫畫</small></div>
          <div class="cp-stat-pill"><b>${totalQs}</b><small>題指圖特訓</small></div>
          <div class="cp-stat-pill"><b>${completedCount}/${list.length}</b><small>滿分通關</small></div>
        </div>
      </section>

      <div class="cp-source-bar">
        <span class="small muted" style="font-weight:700">史料類型：</span>
        <button type="button" class="cp-src-btn ${sourceFilter === 'all' ? 'active' : ''}" data-cp-src="all">全部混搭（${list.length}）</button>
        <button type="button" class="cp-src-btn ${sourceFilter === 'archival' ? 'active' : ''}" data-cp-src="archival">📜 公有領域歷史真圖（${archivalCnt}）</button>
        <button type="button" class="cp-src-btn ${sourceFilter === 'original' ? 'active' : ''}" data-cp-src="original">🖋️ 原創復古版畫補缺（${originalCnt}）</button>
      </div>

      <div class="cp-filter-bar">
        <div class="cp-era-pills" role="tablist" aria-label="篩選歷史課題">
          ${ERAS.map(e => `<button type="button" class="cp-era-btn ${eraFilter === e.id ? 'active' : ''}" data-cp-era="${e.id}">${safeEsc(e.label)}（${eraCounts[e.id]}）</button>`).join('')}
        </div>
        <div class="small muted">已練習 ${attemptedCount} / ${list.length} 幅 · 全部附 HKDSE 滿分示範句與跨課題連結</div>
      </div>

      <div class="cp-gallery">
        ${filtered.length ? filtered.map(c => {
          const p = prog[c.id];
          const qLen = (c.questions || []).length;
          const isOrig = c.sourceKind === 'original';
          const scoreBadge = p
            ? `<span class="cp-card-score ${p.best < qLen ? 'partial' : ''}">${p.best >= qLen ? '✅ 滿分' : '📝 最高'} ${p.best}/${qLen}</span>`
            : '';
          return `
            <article class="cp-card" data-cp-open="${safeEsc(c.id)}">
              <div class="cp-card-thumb">
                <img src="${safeEsc(c.bg)}" alt="${safeEsc(c.zhTitle)}" loading="lazy">
                <span class="cp-card-era era-${safeEsc(c.era)}">${safeEsc(c.year)} · ${safeEsc(c.eraLabel)}</span>
                ${scoreBadge}
                <span class="cp-source-badge ${isOrig ? 'is-original' : ''}">${isOrig ? '🖋️ 原創版畫' : '📜 歷史真圖'}</span>
                <span class="cp-card-live">● 活體微動</span>
              </div>
              <div class="cp-card-body">
                <h3 class="cp-card-title">${safeEsc(c.zhTitle)}</h3>
                <div class="cp-card-meta">${safeEsc(c.artist)} · ${safeEsc(c.publication)}</div>
                <div class="cp-card-motion">🎬 ${safeEsc(c.motionDesc)}</div>
                <div class="cp-card-foot">
                  <button type="button" class="primary" data-cp-open="${safeEsc(c.id)}">拆解漫畫 →</button>
                  <button type="button" data-cp-quiz="${safeEsc(c.id)}">🎯 指圖特訓 (${qLen}題)</button>
                </div>
              </div>
            </article>
          `;
        }).join('') : '<div class="empty">此史料類型與課題組合暫無漫畫，請切換「全部混搭」或「全部課題」。</div>'}
      </div>
    `;
  }

  // Render Studio View (Single Active Cartoon with Living Puppet Stage)
  function renderStudio(c) {
    const list = getCatalog();
    const idx = list.findIndex(x => x.id === c.id);
    const prevC = idx > 0 ? list[idx - 1] : null;
    const nextC = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
    const hotspots = c.hotspots || [];
    const activeHs = hotspots.find(h => h.id === activeHotspotId) || hotspots[0] || null;
    const questions = c.questions || [];

    // Determine quiz target pointer if in quiz mode & not finished
    let quizTargetHs = null;
    if (panelMode === 'quiz' && quiz && !quiz.finished) {
      const curQ = questions[quiz.idx];
      if (curQ && curQ.focusId) {
        quizTargetHs = hotspots.find(h => h.id === curQ.focusId) || null;
      }
    }

    const stageClasses = ['cp-stage'];
    if (isPaused) stageClasses.push('is-paused');
    if (!showPins || (panelMode === 'quiz' && quiz && !quiz.finished)) stageClasses.push('hide-pins');

    const aspectStyle = c.w && c.h ? `aspect-ratio:${c.w}/${c.h};` : '';

    // Build right panel content
    let rightHtml = '';
    if (panelMode === 'explore') {
      rightHtml = `
        <div class="cp-summary-box">
          <strong>歷史背景與主旨：</strong>${safeEsc(c.summary)}
        </div>
        <div class="small muted" style="margin-bottom:6px;font-weight:700">點擊畫上紅點或下方標籤，逐一拆解漫畫視覺特徵：</div>
        <div class="cp-hotspot-chips">
          ${hotspots.map(h => `
            <button type="button" class="cp-hs-chip ${activeHs && activeHs.id === h.id ? 'active' : ''}" data-cp-hs="${safeEsc(h.id)}">
              ${safeEsc(h.num)} ${safeEsc(h.title)}
            </button>
          `).join('')}
        </div>
        ${activeHs ? `
          <div class="cp-hs-detail">
            <h3>${safeEsc(activeHs.num)} ${safeEsc(activeHs.title)}</h3>
            <div class="cp-hs-row"><strong>👁️ 視覺線索：</strong>${safeEsc(activeHs.clue)}</div>
            <div class="cp-hs-row"><strong>📜 歷史象徵：</strong>${safeEsc(activeHs.meaning)}</div>
            <div class="cp-dse-sentence"><strong>✍️ HKDSE 滿分示範句：</strong><br>${safeEsc(activeHs.dseSentence)}</div>
          </div>
        ` : ''}
        <div class="cp-exam-tip">
          <strong>💡 卷一 DBQ 漫畫題高分心法：</strong>${safeEsc(c.examTip)}
        </div>
        <div style="margin-top:14px">
          <button type="button" class="primary" style="width:100%;padding:11px;font-size:14.5px" data-cp-start-quiz="1">
            🎯 進入「紅箭頭指圖」自動評分特訓（${questions.length} 題）→
          </button>
        </div>
      `;
    } else if (quiz && !quiz.finished) {
      const qObj = questions[quiz.idx];
      const chosen = quiz.answers[quiz.idx];
      const answered = chosen !== undefined;
      const isRight = answered && chosen === qObj.ans;
      const letters = ['A', 'B', 'C', 'D'];
      rightHtml = `
        <div class="cp-quiz-prog">
          <span>第 <strong>${quiz.idx + 1}</strong> / ${questions.length} 題</span>
          <span class="cp-skill-tag">考點：${safeEsc(qObj.skill || '漫畫解讀')}</span>
        </div>
        <p class="cp-quiz-q">${safeEsc(qObj.q)}</p>
        <div class="cp-quiz-opts">
          ${(qObj.opts || []).map((opt, oi) => {
            const cls = ['cp-opt-btn'];
            if (answered) {
              if (oi === qObj.ans) cls.push('is-correct');
              else if (oi === chosen) cls.push('is-wrong');
            }
            return `<button type="button" class="${cls.join(' ')}" data-cp-ans="${oi}" ${answered ? 'disabled' : ''}>
              <strong>${letters[oi]}.</strong><span>${safeEsc(opt)}</span>
            </button>`;
          }).join('')}
        </div>
        ${answered ? `
          <div class="cp-quiz-explain ${isRight ? '' : 'wrong'}">
            <strong>${isRight ? '✅ 答對！精準扣連漫畫線索與史實' : '❌ 答錯了！留意紅箭頭所指的視覺特徵'}</strong><br>
            ${safeEsc(qObj.explain)}
          </div>
          <button type="button" class="primary" style="width:100%;padding:10px" data-cp-next-q="1">
            ${quiz.idx < questions.length - 1 ? '下一題 →' : '查看總分並儲存紀錄 →'}
          </button>
        ` : `<div class="small muted">👆 請細看左方活體漫畫中<strong>跳動紅箭頭</strong>所指的特徵，選出最符合史實與漫畫家觀點的答案。</div>`}
      `;
    } else if (quiz && quiz.finished) {
      const score = quiz.answers.reduce((acc, a, i) => acc + (a === questions[i].ans ? 1 : 0), 0);
      const pct = Math.round((score / Math.max(1, questions.length)) * 100);
      rightHtml = `
        <div class="cp-quiz-done">
          <div class="small muted">本幅漫畫指圖特訓完成 · 已自動記錄分數</div>
          <div class="cp-quiz-score-big">${score} / ${questions.length}</div>
          <div style="font-weight:700;color:${pct === 100 ? '#15803d' : '#b45309'};margin-bottom:12px">
            ${pct === 100 ? '🏆 滿分通關！你已完全掌握此幅歷史漫畫的解讀與論證。' : '👏 完成練習！建議切換回「拆解特徵」重溫滿分示範句後再挑戰一次。'}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
            <button type="button" class="primary" data-cp-start-quiz="1">🔄 再測一次</button>
            <button type="button" data-cp-mode="explore">🔍 重溫特徵與滿分句</button>
            ${nextC ? `<button type="button" data-cp-open="${safeEsc(nextC.id)}">下一幅漫畫 →</button>` : ''}
          </div>
        </div>
      `;
    }

    return `
      <div class="cp-studio-top">
        <div class="cp-studio-nav">
          <button type="button" data-cp-back="1">← 返回 ${list.length} 幅漫畫總覽</button>
          <span class="tag ${c.sourceKind === 'original' ? 'gold' : ''}">${c.sourceKind === 'original' ? '🖋️ 原創復古版畫' : '📜 公有領域真圖'}</span>
          <span class="tag">${safeEsc(c.eraLabel)} · ${safeEsc(c.year)}</span>
          <span class="tag teal">${safeEsc(c.themeTag || '')}</span>
        </div>
        <div class="cp-studio-nav">
          ${prevC ? `<button type="button" data-cp-open="${safeEsc(prevC.id)}" title="${safeEsc(prevC.shortTitle)}">‹ 上一幅</button>` : ''}
          <span class="small muted">${idx + 1} / ${list.length}</span>
          ${nextC ? `<button type="button" data-cp-open="${safeEsc(nextC.id)}" title="${safeEsc(nextC.shortTitle)}">下一幅 ›</button>` : ''}
        </div>
      </div>

      <div class="cp-studio-grid">
        <div class="cp-stage-card">
          <div class="cp-stage-header">
            <div>
              <h2>${safeEsc(c.zhTitle)}</h2>
              <div class="cp-stage-sub">${safeEsc(c.enTitle)} · ${safeEsc(c.artist)}（${safeEsc(c.pubDate)}，${safeEsc(c.publication)}）</div>
            </div>
          </div>

          <div class="cp-controls">
            <button type="button" class="cp-ctrl-btn ${!isPaused ? 'active' : ''}" data-cp-toggle-play="1">
              ${isPaused ? '▶ 繼續活體微動' : '⏸ 暫停微動'}
            </button>
            <button type="button" class="cp-ctrl-btn" data-cp-replay="1">↺ 重播動畫</button>
            <button type="button" class="cp-ctrl-btn ${showPins ? 'active' : ''}" data-cp-toggle-pins="1">
              ${showPins ? '👁 隱藏標記點' : '👁 顯示標記點'}
            </button>
          </div>

          <div class="cp-motion-banner">
            <span class="cp-live-dot"></span>
            <span><strong>原畫拆層活體微動：</strong>${safeEsc(c.motionDesc)}</span>
          </div>

          <div class="cp-stage-wrap">
            <div class="${stageClasses.join(' ')}" style="${aspectStyle}" data-anim-key="${animKey}">
              <img class="cp-bg" src="${safeEsc(c.bg)}" alt="${safeEsc(c.zhTitle)}">
              ${(c.layers || []).map(l => `
                <img class="cp-puppet ${safeEsc(l.anim)}"
                  src="${safeEsc(l.file)}"
                  alt=""
                  style="left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%;transform-origin:${safeEsc(l.origin)};">
              `).join('')}
              ${renderFx(c.fx)}
              ${hotspots.map(h => `
                <button type="button"
                  class="cp-pin ${activeHs && activeHs.id === h.id ? 'active' : ''}"
                  style="left:${h.x}%;top:${h.y}%;"
                  data-cp-hs="${safeEsc(h.id)}"
                  title="${safeEsc(h.title)}"
                  aria-label="特徵 ${safeEsc(h.title)}">${safeEsc(h.num)}</button>
              `).join('')}
              ${quizTargetHs ? `
                <div class="cp-quiz-ring" style="left:${quizTargetHs.x}%;top:${quizTargetHs.y}%;"></div>
                <div class="cp-quiz-pointer" style="left:${quizTargetHs.x}%;top:${Math.max(12, quizTargetHs.y - 5)}%;">
                  <span class="cp-quiz-pointer-tag">看這裡：${safeEsc(quizTargetHs.title)}</span>
                  <span class="cp-quiz-pointer-arrow"></span>
                </div>
              ` : ''}
            </div>
          </div>

          <div class="cp-provenance">
            <strong>史料出處與版權：</strong>${safeEsc(c.artist)}，原載於${safeEsc(c.publication)}（${safeEsc(c.pubDate)}）。授權狀態：${safeEsc(c.license)}。
          </div>

          <div class="cp-crosslinks">
            <button type="button" data-cp-go-study="${safeEsc(c.studyTopic || 'wars')}">📘 閱讀對應課題筆記 →</button>
            ${c.mindmapId ? `<button type="button" data-cp-go-mm="${safeEsc(c.mindmapId)}">🧠 開啟對應腦圖 →</button>` : ''}
            <button type="button" data-cp-go-tl="${safeEsc(c.studyTopic || 'wars')}">📅 查看歷史時序表 →</button>
            <button type="button" data-cp-go-bank="${safeEsc(c.bankQuery || '')}">📝 實戰相關歷屆試題 →</button>
          </div>
        </div>

        <aside class="cp-panel">
          <div class="cp-mode-tabs">
            <button type="button" class="cp-mode-tab ${panelMode === 'explore' ? 'active' : ''}" data-cp-mode="explore">
              🔍 拆解漫畫特徵（${hotspots.length}）
            </button>
            <button type="button" class="cp-mode-tab ${panelMode === 'quiz' ? 'active' : ''}" data-cp-mode="quiz">
              🎯 指圖特訓（${questions.length}題）
            </button>
          </div>
          ${rightHtml}
        </aside>
      </div>
    `;
  }

  function renderCartoonsPage() {
    if (activeId) {
      const c = getById(activeId);
      if (c) return renderStudio(c);
      activeId = null;
    }
    return renderGallery();
  }

  // Inject matching cartoons strip inside Study Room (for wars, peace, europe)
  function injectStudyCartoonStrip() {
    if (typeof view !== 'string' || view !== 'study') return;
    if (typeof studyTopicId !== 'string' || !studyTopicId) return;
    const matches = getCatalog().filter(c => c.studyTopic === studyTopicId);
    if (!matches.length) return;
    const appEl = document.getElementById('app');
    if (!appEl || appEl.querySelector('.cp-study-strip')) return;

    const strip = document.createElement('section');
    strip.className = 'cp-study-strip noprint';
    strip.innerHTML = `
      <h3>🎞️ 本課題精選「活體微動」政治漫畫（${matches.length} 幅｜歷史真圖＋原創版畫）</h3>
      <div class="cp-strip-row">
        ${matches.map(c => `<button type="button" class="cp-strip-btn" data-open-cartoon="${safeEsc(c.id)}">${c.sourceKind === 'original' ? '🖋️' : '📜'} ${safeEsc(c.shortTitle)} →</button>`).join('')}
      </div>
    `;
    const firstH = appEl.querySelector('.head, h1');
    if (firstH && firstH.nextSibling) {
      firstH.parentNode.insertBefore(strip, firstH.nextSibling);
    } else {
      appEl.prepend(strip);
    }
  }

  // Match a timeline event to a cartoon (used by timeline-pro.js)
  function matchEvent(tlEvent) {
    if (!tlEvent) return null;
    const hay = [tlEvent.date, tlEvent.title, tlEvent.impact || '', tlEvent.excerpt || ''].join(' ');
    const yr = String(tlEvent.start || tlEvent.date || '').slice(0, 4);
    for (const c of getCatalog()) {
      if (c.studyTopic && tlEvent.topic && c.studyTopic !== tlEvent.topic && !(c.id === 'marshall_1950' && tlEvent.topic === 'peace')) {
        continue;
      }
      const kws = c.timelineMatch || [];
      if (kws.some(k => k && hay.includes(k))) {
        const cy = parseInt(c.year, 10) || 0;
        const ey = parseInt(yr, 10) || 0;
        const span = c.sourceKind === 'original' ? 25 : 6;
        if (!cy || !ey || Math.abs(cy - ey) <= span) return c;
      }
    }
    return null;
  }

  // Hook into global render() cleanly
  if (typeof render === 'function') {
    const prevRender = render;
    render = function () {
      if (typeof view === 'string' && view === 'cartoons') {
        document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === 'cartoons'));
        const appEl = document.getElementById('app');
        if (appEl) appEl.innerHTML = renderCartoonsPage();
      } else {
        prevRender();
        if (typeof view === 'string' && view === 'study') {
          injectStudyCartoonStrip();
        }
      }
    };
  }

  // Delegated click handler
  document.addEventListener('click', e => {
    const openBtn = e.target.closest('[data-open-cartoon]');
    if (openBtn) {
      e.preventDefault();
      openCartoon(openBtn.dataset.openCartoon, openBtn.dataset.openCartoonQuiz === '1');
      return;
    }

    const b = e.target.closest('button');
    if (b && b.dataset) {
      const d = b.dataset;
      if (d.cpSrc) {
        sourceFilter = d.cpSrc;
        render();
        return;
      }
      if (d.cpEra) {
        eraFilter = d.cpEra;
        render();
        return;
      }
      if (d.cpQuiz) {
        e.stopPropagation();
        openCartoon(d.cpQuiz, true);
        return;
      }
      if (d.cpOpen) {
        e.stopPropagation();
        openCartoon(d.cpOpen, false);
        return;
      }
      if (d.cpBack) {
        activeId = null;
        quiz = null;
        render();
        return;
      }
      if (d.cpHs) {
        activeHotspotId = d.cpHs;
        panelMode = 'explore';
        render();
        return;
      }
      if (d.cpMode) {
        const c = getById(activeId);
        if (d.cpMode === 'quiz' && c) {
          if (!quiz || quiz.finished) startQuizFor(c);
          else { panelMode = 'quiz'; render(); }
        } else {
          panelMode = 'explore';
          render();
        }
        return;
      }
      if (d.cpStartQuiz) {
        const c = getById(activeId);
        if (c) startQuizFor(c);
        return;
      }
      if (d.cpTogglePlay) {
        isPaused = !isPaused;
        render();
        return;
      }
      if (d.cpReplay) {
        isPaused = false;
        animKey += 1;
        render();
        return;
      }
      if (d.cpTogglePins) {
        showPins = !showPins;
        render();
        return;
      }
      if (d.cpAns !== undefined && quiz && !quiz.finished) {
        const c = getById(activeId);
        if (!c) return;
        const chosen = Number(d.cpAns);
        const qObj = c.questions[quiz.idx];
        quiz.answers[quiz.idx] = chosen;
        if (chosen !== qObj.ans && window.HLDrill && typeof window.HLDrill.addWrongQuestion === 'function') {
          window.HLDrill.addWrongQuestion({
            id: 'cartoon_' + qObj.id,
            topic: c.studyTopic || 'wars',
            badge: `🎞️ ${c.shortTitle}`,
            context: `政治漫畫指圖特訓：${c.zhTitle}（${c.pubDate}）`,
            stem: qObj.q,
            choices: qObj.opts,
            ans: qObj.ans,
            why: qObj.explain,
            shortTag: c.shortTitle
          }, 'cartoon');
        }
        render();
        return;
      }
      if (d.cpNextQ && quiz) {
        const c = getById(activeId);
        if (!c) return;
        if (quiz.idx < c.questions.length - 1) {
          quiz.idx += 1;
          const nq = c.questions[quiz.idx];
          if (nq && nq.focusId) activeHotspotId = nq.focusId;
          render();
        } else {
          quiz.finished = true;
          const score = quiz.answers.reduce((acc, a, i) => acc + (a === c.questions[i].ans ? 1 : 0), 0);
          const dur = Math.max(5, Math.round((Date.now() - quiz.startedAt) / 1000));
          recordCartoonScore(c, score, c.questions.length, dur);
          render();
        }
        return;
      }
      if (d.cpGoStudy) {
        if (typeof studyTopicId !== 'undefined') studyTopicId = d.cpGoStudy;
        if (typeof go === 'function') go('study');
        return;
      }
      if (d.cpGoMm) {
        const mmId = d.cpGoMm;
        const topicPrefix = mmId.split('-')[0];
        if (typeof go === 'function') go('mindmaps');
        setTimeout(() => {
          const tBtn = document.querySelector(`[data-mm-topic="${topicPrefix}"]`);
          if (tBtn) tBtn.click();
          setTimeout(() => {
            const cBtn = document.querySelector(`[data-mm-open="${mmId}"]`);
            if (cBtn) cBtn.click();
          }, 80);
        }, 60);
        return;
      }
      if (d.cpGoTl) {
        if (typeof timeFilter === 'object' && timeFilter) {
          timeFilter.topic = d.cpGoTl;
          timeFilter.q = '';
        }
        if (typeof go === 'function') go('timeline');
        return;
      }
      if (d.cpGoBank !== undefined) {
        if (typeof filters === 'object' && filters) {
          filters.search = d.cpGoBank;
          filters.topic = '';
          filters.year = '';
          filters.paper = '';
        }
        if (typeof page !== 'undefined') page = 1;
        if (typeof go === 'function') go('bank');
        return;
      }
    }

    // Card click anywhere opens cartoon
    const card = e.target.closest('.cp-card[data-cp-open]');
    if (card) {
      openCartoon(card.dataset.cpOpen, false);
    }
  });

  window.HLCartoons = {
    open: openCartoon,
    getAll: getCatalog,
    getById,
    matchEvent,
    getStats: function () {
      const list = getCatalog();
      const prog = loadProgress();
      const mastered = list.filter(c => prog[c.id] && prog[c.id].best >= (c.questions || []).length).length;
      return { total: list.length, mastered, progress: prog };
    }
  };
})();
