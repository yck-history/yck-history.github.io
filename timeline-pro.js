/* 歷史研習室 — 進階歷史時序表模組（年代分組 + 雙軌並排對照 + 核心轉捩點 + 關聯歷屆題 + 雙向自測 + 即時排序挑戰） */
(function () {
  'use strict';

  const TOPIC_COLORS = {
    hk: '#0f766e',
    china: '#b91c1c',
    japan: '#4338ca',
    wars: '#9a3412',
    peace: '#1d4ed8',
    europe: '#0369a1',
    cooperation: '#15803d',
  };

  const EAST_ASIA_TOPICS = new Set(['hk', 'china', 'japan']);

  const ERAS = [
    { id: 'all', label: '全部時期', start: '', end: '' },
    { id: 'e1', label: '1900–1919 世紀初與一戰', start: '1900', end: '1919' },
    { id: 'e2', label: '1919–1939 戰間期', start: '1919', end: '1939' },
    { id: 'e3', label: '1939–1945 二戰時期', start: '1939', end: '1945' },
    { id: 'e4', label: '1945–1978 冷戰前期／毛時代', start: '1945', end: '1978' },
    { id: 'e5', label: '1978–2000 改革開放／後冷戰', start: '1978', end: '2000' },
  ];

  const SUBTOPIC_KEYWORDS = {
    '冷戰': /冷戰|美蘇|蘇聯|戈爾巴喬夫|戈巴卓夫|柏林|古巴|韓戰|杜魯門|馬歇爾|北約|華沙|阿富汗/,
    '以阿衝突': /以色列|阿拉伯|巴勒斯坦|中東|蘇彝士|六日|贖罪日|大衛營|奧斯陸|阿拉法特/,
    '南非種族隔離': /南非|種族隔離|曼德拉|非國大|戴克拉克|德克勒克/,
    '巴爾幹半島衝突': /巴爾幹|南斯拉夫|波斯尼亞|科索沃|塞爾維亞|鐵托|代頓/,
  };

  let tlViewMode = 'rail'; // 'rail' | 'parallel'
  let tlQuizMode = 'off'; // 'off' | 'hideDate' | 'hideTitle'
  let tlKeyOnly = false;
  let tlSubtopic = '';
  const tlRevealed = new Set();
  let tlSortQuiz = null; // { ids: string[], checked: boolean }
  let relatedCache = null;

  function safeEsc(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function safeStudyText(s) {
    if (typeof studyText === 'function') return studyText(s);
    return safeEsc(s).replace(/\n/g, '<br>');
  }

  function getDecadeKey(start) {
    if (start < 1900) return '1900年前';
    if (start >= 2000) return '2000年';
    const d = Math.floor(start / 10) * 10;
    return `${d}年代`;
  }

  function extractTerms(title) {
    const cleaned = title
      .replace(/[「」『』《》（）()、，。：；—–\-·／\d年]/g, ' ')
      .split(/\s+/)
      .map(s => s.trim())
      .filter(s => s.length >= 2 && !/^(成立|開始|時期|階段|發展|通過|簽訂|簽署|頒布|建立|推行|實施|提出|宣布|引發|成為|首次|全面|正式|中國|日本|香港|歐洲|世界|國際|政府|國家)$/.test(s));
    return cleaned.slice(0, 4);
  }

  function getRelatedQuestions(e) {
    if (typeof R === 'undefined' || !Array.isArray(R)) return [];
    if (!relatedCache) relatedCache = new Map();
    if (relatedCache.has(e.id)) return relatedCache.get(e.id);

    const terms = extractTerms(e.title);
    const subRe = e.subtopic ? SUBTOPIC_KEYWORDS[e.subtopic] : null;
    const scored = [];

    for (const r of R) {
      let score = 0;
      const links = r.studyLinks || [];
      const exactSec = links.some(l => l.topic === e.topic && l.section === e.section);
      const sameTopic = links.some(l => l.topic === e.topic);

      if (subRe) {
        if (!subRe.test(r.title + ' ' + (r.topics || []).join(' '))) continue;
        score += 6;
      } else if (exactSec) {
        score += 4;
      } else if (sameTopic) {
        score += 2;
      } else {
        continue;
      }

      for (const kw of terms) {
        if (r.title.includes(kw)) score += 5;
      }

      if (r.title.includes(String(e.start))) score += 4;

      // Prefer Paper 2 essays or DBQ (c)/(b) big questions
      if (r.paper === 2) score += 2;
      else if (/\(c\)|\(d\)/.test(String(r.q))) score += 1;

      if (score >= 5 || (exactSec && score >= 4)) {
        scored.push({ r, score });
      }
    }

    scored.sort((a, b) => b.score - a.score || b.r.year - a.r.year);
    const seen = new Set();
    const out = [];
    for (const item of scored) {
      const baseKey = `${item.r.year}-${item.r.paper}-${String(item.r.q).replace(/\([a-z]\)/, '')}`;
      if (seen.has(baseKey)) continue;
      seen.add(baseKey);
      out.push(item.r);
      if (out.length >= 3) break;
    }

    relatedCache.set(e.id, out);
    return out;
  }

  function filteredTimeline() {
    if (typeof D === 'undefined' || !D || !Array.isArray(D.timeline)) return [];
    const a = timeFilter.start === '' ? -Infinity : Number(timeFilter.start);
    const b = timeFilter.end === '' ? Infinity : Number(timeFilter.end);
    const q = (timeFilter.q || '').trim().toLowerCase();

    return D.timeline.filter(e => {
      if (timeFilter.topic && e.topic !== timeFilter.topic) return false;
      if (timeFilter.category && e.category !== timeFilter.category) return false;
      if (tlKeyOnly && !e.key) return false;
      if (timeFilter.topic === 'peace' && tlSubtopic && e.subtopic !== tlSubtopic) return false;
      if (e.end < a || e.start > b) return false;
      if (q) {
        const hay = [e.title, e.date, e.category, e.subtopic || '', e.impact || '', e.excerpt || ''].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function shuffleArr(arr) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function startInlineSortQuiz(rows) {
    const singles = shuffleArr(rows.filter(e => e.start === e.end));
    const chosen = [];
    const usedYears = new Set();
    for (const e of singles) {
      if (!usedYears.has(e.start)) {
        chosen.push(e);
        usedYears.add(e.start);
        if (chosen.length >= 5) break;
      }
    }
    if (chosen.length < 3) {
      if (typeof toast === 'function') toast('目前篩選範圍內不同年份的單年事件不足 3 項，請放寬篩選條件再試。');
      return;
    }
    let ids = shuffleArr(chosen).map(e => e.id);
    const sorted = [...ids].sort((x, y) => {
      const ex = D.timeline.find(t => t.id === x);
      const ey = D.timeline.find(t => t.id === y);
      return ex.start - ey.start;
    });
    if (ids.every((id, i) => id === sorted[i])) ids.reverse();
    tlSortQuiz = { ids, checked: false };
    render();
  }

  function renderInlineSortDrawer() {
    if (!tlSortQuiz) return '';
    const items = tlSortQuiz.ids.map(id => D.timeline.find(e => e.id === id)).filter(Boolean);
    const expected = [...items].sort((a, b) => a.start - b.start);
    const rightCount = items.filter((e, i) => e.id === expected[i].id).length;

    return `<section class="tl-sort-drawer noprint" aria-label="即時年代排序挑戰">
      <div class="tl-sort-head">
        <div>
          <h3>即時年代排序挑戰（由早至晚）</h3>
          <p class="small muted">從目前篩選範圍隨機抽出 ${items.length} 項不同年份事件。按 ↑／↓ 調整先後次序再核對。</p>
        </div>
        <button data-tl-sort-close="1">關閉挑戰 ✕</button>
      </div>
      <ol class="tl-sort-list">
        ${items.map((e, i) => {
          const t = D.studyTopics.find(x => x.id === e.topic);
          const isRight = tlSortQuiz.checked && e.id === expected[i].id;
          const isWrong = tlSortQuiz.checked && !isRight;
          const cleanTitle = e.title.replace(/(?:1[6-9]\d{2}|20\d{2})年?/g, '〔年份〕');
          return `<li class="tl-sort-item ${isRight ? 'correct' : isWrong ? 'wrong' : ''}">
            <span class="tl-sort-idx">${i + 1}</span>
            <div class="tl-sort-body">
              <div class="tl-meta-tags">
                <span class="tl-topic-chip tl-t-${safeEsc(e.topic)}">${safeEsc(t ? t.title : e.topic)}</span>
                ${tlSortQuiz.checked ? `<span class="tag ${isRight ? 'teal' : 'gold'}">${safeEsc(e.date)} · ${isRight ? '位置正確 ✓' : '應排第 ' + (expected.findIndex(x => x.id === e.id) + 1) + ' 位'}</span>` : ''}
              </div>
              <b>${safeEsc(tlSortQuiz.checked ? e.title : cleanTitle)}</b>
              ${tlSortQuiz.checked && e.impact ? `<div class="small muted" style="margin-top:4px">${safeEsc(e.impact)}</div>` : ''}
            </div>
            <div class="tl-sort-moves">
              <button data-tl-sort-move="${i}" data-tl-sort-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="上移">↑</button>
              <button data-tl-sort-move="${i}" data-tl-sort-dir="1" ${i === items.length - 1 ? 'disabled' : ''} aria-label="下移">↓</button>
            </div>
          </li>`;
        }).join('')}
      </ol>
      <div class="actions">
        <button class="primary" data-tl-sort-check="1">${tlSortQuiz.checked ? `已核對：${rightCount} / ${items.length} 正確` : '核對先後次序'}</button>
        <button data-tl-sort-new="1">換一組事件</button>
      </div>
    </section>`;
  }

  function renderEventCard(e, compact) {
    const t = D.studyTopics.find(x => x.id === e.topic);
    const s = t ? t.sections.find(x => x.id === e.section) : null;
    const revealed = tlRevealed.has(e.id);
    const hideDate = tlQuizMode === 'hideDate' && !revealed;
    const hideTitle = tlQuizMode === 'hideTitle' && !revealed;
    const relQs = compact ? [] : getRelatedQuestions(e);

    const dateHtml = hideDate
      ? `<button class="tl-masked noprint" data-tl-reveal="${safeEsc(e.id)}" aria-expanded="false">？ 點擊顯示年份</button>`
      : `<span class="tl-date-text">${safeEsc(e.date)}</span>${tlQuizMode === 'hideDate' ? `<button class="noprint time-reveal" data-tl-reveal="${safeEsc(e.id)}">重新隱藏</button>` : ''}`;

    const titleHtml = hideTitle
      ? `<button class="tl-masked noprint" data-tl-reveal="${safeEsc(e.id)}" aria-expanded="false">？ 回想此年份的重要史實（點擊揭示）</button>`
      : `${safeEsc(e.title)}${tlQuizMode === 'hideTitle' ? ` <button class="noprint" style="font-size:11px;padding:2px 7px;margin-left:6px" data-tl-reveal="${safeEsc(e.id)}">重新隱藏</button>` : ''}`;

    const matchedCartoon = (!hideTitle && window.HLCartoons && typeof window.HLCartoons.matchEvent === 'function')
      ? window.HLCartoons.matchEvent(e)
      : null;

    if (compact) {
      return `<article class="tl-mini-card tl-t-${safeEsc(e.topic)} ${e.key ? 'is-key' : ''}">
        <div class="tl-mini-top">
          <span class="tl-mini-date">${hideDate ? `<button class="tl-masked noprint" style="font-size:12px;padding:2px 8px" data-tl-reveal="${safeEsc(e.id)}">？ 顯示年份</button>` : safeEsc(e.date)}</span>
          <div class="tl-meta-tags" style="margin:0">
            <span class="tl-topic-chip tl-t-${safeEsc(e.topic)}">${safeEsc(t ? t.title : e.topic)}</span>
            ${e.key ? '<span class="tl-key-badge">★ 轉捩點</span>' : ''}
            ${e.subtopic ? `<span class="tl-subtopic-chip">${safeEsc(e.subtopic)}</span>` : ''}
          </div>
        </div>
        <h4>${titleHtml}</h4>
        ${!hideTitle && e.impact ? `<p class="tl-mini-impact">${safeEsc(e.impact)}</p>` : ''}
        <div class="tl-card-foot" style="margin-top:4px">
          ${t && s ? `<button class="noprint" style="font-size:12px;padding:4px 9px" data-study-topic="${safeEsc(t.id)}" data-study-section="${safeEsc(s.id)}">筆記 →</button>` : ''}
          ${matchedCartoon ? `<button class="tl-cartoon-btn noprint" data-open-cartoon="${safeEsc(matchedCartoon.id)}">🎞️ 漫畫微動畫 →</button>` : ''}
          ${!hideTitle ? `<details class="time-source"><summary>原筆記摘錄</summary><p>${safeStudyText(e.excerpt)}</p><small>${safeEsc(e.source)} · ${safeEsc(e.loc)}</small></details>` : ''}
        </div>
      </article>`;
    }

    return `<article class="tl-card tl-t-${safeEsc(e.topic)} ${e.key ? 'is-key' : ''}">
      <div class="tl-card-date">
        ${dateHtml}
        ${e.key ? '<span class="tl-key-badge">★ 核心轉捩點</span>' : ''}
        ${e.category === '發展階段' ? '<span class="tl-stage-badge">發展階段</span>' : ''}
      </div>
      <div class="tl-card-body">
        <div class="tl-meta-tags">
          <span class="tl-topic-chip tl-t-${safeEsc(e.topic)}">${safeEsc(t ? t.title : e.topic)}</span>
          <span class="tag">${safeEsc(e.category)}</span>
          ${e.subtopic ? `<span class="tl-subtopic-chip">${safeEsc(e.subtopic)}</span>` : ''}
          ${s ? `<span class="small muted">章節：${safeEsc(s.title)}</span>` : ''}
        </div>
        <h3 class="tl-card-title">${titleHtml}</h3>
        ${!hideTitle && e.impact ? `<p class="tl-impact"><strong>核心意義／因果：</strong>${safeEsc(e.impact)}</p>` : ''}
        ${!hideTitle && relQs.length ? `<div class="tl-related-qs noprint"><span class="tl-related-label">關聯歷屆題：</span>${relQs.map(r => `<button class="tl-q-btn" data-open="${safeEsc(r.id)}" title="${safeEsc(r.title)}">${r.year} 卷${r.paper === 1 ? '一' : '二'} Q${safeEsc(r.q)} →</button>`).join('')}</div>` : ''}
        <div class="tl-card-foot">
          ${t && s ? `<button class="noprint" data-study-topic="${safeEsc(t.id)}" data-study-section="${safeEsc(s.id)}">閱讀筆記及相關題目 →</button>` : ''}
          ${matchedCartoon ? `<button class="tl-cartoon-btn noprint" data-open-cartoon="${safeEsc(matchedCartoon.id)}">🎞️ 漫畫微動畫：${safeEsc(matchedCartoon.shortTitle)} →</button>` : ''}
          ${!hideTitle ? `<details class="time-source"><summary>核對筆記摘錄</summary><p>${safeStudyText(e.excerpt)}</p><small>${safeEsc(e.source)} · ${safeEsc(e.loc)}</small></details>` : ''}
        </div>
      </div>
    </article>`;
  }

  function renderGroups(rows) {
    if (!rows.length) {
      return '<div class="empty">沒有符合條件的事件，請調整課題、時代、關鍵字或取消「只看轉捩點」。</div>';
    }

    const groups = new Map();
    for (const e of rows) {
      const k = getDecadeKey(e.start);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(e);
    }

    if (tlViewMode === 'parallel') {
      const singleTopicHint = timeFilter.topic
        ? `<div class="notice noprint" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px"><span>目前正單獨篩選「${safeEsc((D.studyTopics.find(t => t.id === timeFilter.topic) || {}).title || '')}」，只會顯示對應一欄。</span><button class="primary" data-tl-topic="all">顯示全部課題進行東亞 ↔ 世界對照 →</button></div>`
        : '';

      return singleTopicHint + `<div class="tl-parallel-head">
        <div class="tl-lane-banner east-asia"><span>東亞脈絡（香港・中國・日本）</span><span>${rows.filter(e => EAST_ASIA_TOPICS.has(e.topic)).length} 項</span></div>
        <div class="tl-lane-banner world"><span>世界脈絡（兩次大戰・戰後衝突與和平・歐洲・國際協作）</span><span>${rows.filter(e => !EAST_ASIA_TOPICS.has(e.topic)).length} 項</span></div>
      </div>` + [...groups.entries()].map(([dec, list]) => {
        const ea = list.filter(e => EAST_ASIA_TOPICS.has(e.topic));
        const wd = list.filter(e => !EAST_ASIA_TOPICS.has(e.topic));
        return `<section class="tl-decade-group">
          <div class="tl-decade-header"><h2>${safeEsc(dec)}</h2><span>東亞 ${ea.length} 項 · 世界 ${wd.length} 項</span></div>
          <div class="tl-parallel-grid">
            <div class="tl-lane-col">${ea.length ? ea.map(e => renderEventCard(e, true)).join('') : '<div class="tl-lane-empty">此年代在目前篩選下暫無東亞事件</div>'}</div>
            <div class="tl-lane-col">${wd.length ? wd.map(e => renderEventCard(e, true)).join('') : '<div class="tl-lane-empty">此年代在目前篩選下暫無世界事件</div>'}</div>
          </div>
        </section>`;
      }).join('');
    }

    return [...groups.entries()].map(([dec, list]) => `<section class="tl-decade-group">
      <div class="tl-decade-header"><h2>${safeEsc(dec)}</h2><span>${list.length} 項事件</span></div>
      <div class="tl-rail">${list.map(e => renderEventCard(e, false)).join('')}</div>
    </section>`).join('');
  }

  function renderTimelinePro() {
    const invalid =
      (timeFilter.start !== '' && !Number.isInteger(Number(timeFilter.start))) ||
      (timeFilter.end !== '' && !Number.isInteger(Number(timeFilter.end))) ||
      (timeFilter.start !== '' && timeFilter.end !== '' && Number(timeFilter.start) > Number(timeFilter.end));

    const rows = invalid ? [] : filteredTimeline();
    const totalAll = D.timeline.length;
    const totalKeys = D.timeline.filter(e => e.key).length;
    const cats = [...new Set(D.timeline.map(e => e.category))];
    const peaceSubs = ['冷戰', '以阿衝突', '南非種族隔離', '巴爾幹半島衝突'];

    const activeEra = ERAS.find(er => er.start === String(timeFilter.start) && er.end === String(timeFilter.end));

    const topicCounts = {};
    for (const e of D.timeline) topicCounts[e.topic] = (topicCounts[e.topic] || 0) + 1;

    return title('歷史時序表', '完整涵蓋七大課題核心史實、轉捩點與因果脈絡，支援跨課題並排對照、直連歷屆試題及雙向記憶自測。') + `
      <section class="tl-hero">
        <div class="tl-hero-main">
          <div class="tl-hero-badges">
            <span class="tag teal">${totalAll} 項完整史實與發展階段</span>
            <span class="tl-key-badge">★ ${totalKeys} 個核心轉捩點</span>
            <span class="tag">已修正同年先後次序</span>
          </div>
          <p>依校本 26-27 筆記與 HKDSE 課程重點編排，補齊辛亥革命、抗日戰爭、日佔時期、極權擴張、南非種族隔離、巴爾幹半島衝突等必考史實。可按年代閱讀、切換「東亞 ↔ 世界並排對照」，或一鍵啟動即時排序挑戰。</p>
        </div>
        <div class="tl-hero-side noprint">
          <button class="primary" data-tl-sort-start="1">用目前篩選做排序挑戰 →</button>
          <button data-time-study="1">返回課題溫習室 →</button>
        </div>
      </section>

      <div class="tl-topic-pills noprint" role="group" aria-label="課題快速篩選">
        <button class="tl-topic-pill ${!timeFilter.topic ? 'active' : ''}" data-tl-topic="all">全部課題 <span class="tl-cnt">(${totalAll})</span></button>
        ${D.studyTopics.map(t => `<button class="tl-topic-pill ${timeFilter.topic === t.id ? 'active' : ''}" data-tl-topic="${safeEsc(t.id)}"><span class="tl-dot" style="background:${TOPIC_COLORS[t.id] || '#145d4d'}"></span>${safeEsc(t.title)} <span class="tl-cnt">(${topicCounts[t.id] || 0})</span></button>`).join('')}
      </div>

      <section class="tl-console noprint">
        <div class="tl-era-row">
          <span class="tl-era-label">快捷時代：</span>
          ${ERAS.map(er => `<button class="tl-era-btn ${activeEra && activeEra.id === er.id ? 'active' : ''}" data-tl-era-start="${er.start}" data-tl-era-end="${er.end}">${safeEsc(er.label)}</button>`).join('')}
        </div>

        <div class="tl-filter-grid">
          <label>課題
            <select id="tlTopic">${options(D.studyTopics.map(t => [t.id, t.title]), timeFilter.topic, '全部課題 · 跨課題對照')}</select>
          </label>
          <label>範疇
            <select id="tlCategory">${options(cats, timeFilter.category, '全部範疇')}</select>
          </label>
          <label>開始年份
            <input id="tlStart" type="number" step="1" value="${safeEsc(timeFilter.start)}" placeholder="1900">
          </label>
          <label>結束年份
            <input id="tlEnd" type="number" step="1" value="${safeEsc(timeFilter.end)}" placeholder="2000">
          </label>
          <label>即時搜尋（事件、年份、意義、摘錄）
            <input id="tlSearch" value="${safeEsc(timeFilter.q)}" placeholder="例如：辛亥、慕尼黑、曼德拉、基本法">
          </label>
        </div>

        ${timeFilter.topic === 'peace' ? `<div class="tl-era-row" style="margin-top:-4px;margin-bottom:12px">
          <span class="tl-era-label">4.2 分項主題：</span>
          <button class="tl-era-btn ${!tlSubtopic ? 'active' : ''}" data-tl-subtopic="all">全部（${topicCounts.peace || 0}）</button>
          ${peaceSubs.map(st => `<button class="tl-era-btn ${tlSubtopic === st ? 'active' : ''}" data-tl-subtopic="${safeEsc(st)}">${safeEsc(st)}</button>`).join('')}
        </div>` : ''}

        <div class="tl-toolbar">
          <div class="tl-seg-group" role="group" aria-label="檢視模式">
            <button class="tl-seg-btn ${tlViewMode === 'rail' ? 'active' : ''}" data-tl-view="rail">時間軸視圖</button>
            <button class="tl-seg-btn ${tlViewMode === 'parallel' ? 'active' : ''}" data-tl-view="parallel">東亞 ↔ 世界並排對照</button>
          </div>

          <div class="tl-seg-group" role="group" aria-label="記憶自測模式">
            <button class="tl-seg-btn ${tlQuizMode === 'off' ? 'active' : ''}" data-tl-quiz="off">正常閱讀</button>
            <button class="tl-seg-btn ${tlQuizMode === 'hideDate' ? 'active' : ''}" data-tl-quiz="hideDate">隱藏年份自測</button>
            <button class="tl-seg-btn ${tlQuizMode === 'hideTitle' ? 'active' : ''}" data-tl-quiz="hideTitle">隱藏事件自測</button>
          </div>

          <div class="tl-toolbar-actions">
            <button class="tl-key-toggle ${tlKeyOnly ? 'active' : ''}" data-tl-key-only="1" aria-pressed="${tlKeyOnly}">★ 只看轉捩點</button>
            <button data-tl-reset="1">重設篩選</button>
            <button data-action="print">列印時序表</button>
          </div>
        </div>
      </section>

      ${invalid ? '<div class="notice" role="alert">請輸入整數年份；開始年份不可遲於結束年份。</div>' : ''}

      <div class="tl-result-bar">
        <b>共顯示 ${rows.length} 項史實（其中 ★ 轉捩點 ${rows.filter(e => e.key).length} 項）</b>
        <span class="small muted">由早至晚 · 同年事件已按月份因果排序 · 跨年階段納入重疊年份</span>
      </div>

      ${tlQuizMode !== 'off' ? `<div class="tl-quiz-banner noprint">
        <span>${tlQuizMode === 'hideDate' ? '記憶自測（隱藏年份）：先回想事件發生年份，再點擊「？ 顯示年份」核對。' : '反向自測（隱藏事件）：看年份、課題與範疇回想重要史實，再點擊方框核對。'}</span>
        <div style="display:flex;gap:8px">
          <button data-tl-reveal-all="1">全部揭示</button>
          <button data-tl-hide-all="1">全部重新隱藏</button>
        </div>
      </div>` : ''}

      ${renderInlineSortDrawer()}

      ${renderGroups(rows)}

      <section class="recall">
        <h3>高分溫習心法：把時間軸轉化為論述題證據</h3>
        <ol>
          <li><strong>看前因與轉折</strong>：點選「★ 只看轉捩點」，串連時代分水嶺（如 1919、1929、1945、1978、1991）如何改變歷史走向。</li>
          <li><strong>跨課題對照</strong>：切換至「東亞 ↔ 世界並排對照」，觀察冷戰、經濟大衰退等國際格局如何同時牽動中、港、日發展。</li>
          <li><strong>即讀即練</strong>：直接點擊卡片下的「關聯歷屆題」按鈕，把剛溫習的史實立即應用到歷屆試題分析與範文中。</li>
        </ol>
      </section>
    `;
  }

  // Hook into global render() using the exact modular pattern of mindmaps.js & teacher-admin.js
  if (typeof render === 'function') {
    const prevRender = render;
    render = function () {
      if (view === 'timeline') {
        document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === 'timeline'));
        const appEl = document.getElementById('app');
        if (appEl) appEl.innerHTML = renderTimelinePro();
      } else {
        prevRender();
      }
    };
  }

  // Event delegation for upgraded timeline controls
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;

    if (d.tlTopic) {
      timeFilter.topic = d.tlTopic === 'all' ? '' : d.tlTopic;
      if (timeFilter.topic !== 'peace') tlSubtopic = '';
      tlSortQuiz = null;
      render();
      return;
    }
    if (d.tlSubtopic) {
      tlSubtopic = d.tlSubtopic === 'all' ? '' : d.tlSubtopic;
      tlSortQuiz = null;
      render();
      return;
    }
    if (d.tlEraStart !== undefined) {
      timeFilter.start = d.tlEraStart;
      timeFilter.end = d.tlEraEnd;
      tlSortQuiz = null;
      render();
      return;
    }
    if (d.tlView) {
      tlViewMode = d.tlView;
      render();
      return;
    }
    if (d.tlQuiz) {
      tlQuizMode = d.tlQuiz;
      tlRevealed.clear();
      render();
      return;
    }
    if (d.tlKeyOnly) {
      tlKeyOnly = !tlKeyOnly;
      tlSortQuiz = null;
      render();
      return;
    }
    if (d.tlReset) {
      timeFilter = { topic: '', category: '', start: '', end: '', q: '' };
      tlKeyOnly = false;
      tlSubtopic = '';
      tlQuizMode = 'off';
      tlRevealed.clear();
      tlSortQuiz = null;
      render();
      return;
    }
    if (d.tlReveal) {
      if (tlRevealed.has(d.tlReveal)) tlRevealed.delete(d.tlReveal);
      else tlRevealed.add(d.tlReveal);
      render();
      return;
    }
    if (d.tlRevealAll) {
      filteredTimeline().forEach(x => tlRevealed.add(x.id));
      render();
      return;
    }
    if (d.tlHideAll) {
      tlRevealed.clear();
      render();
      return;
    }
    if (d.tlSortStart || d.tlSortNew) {
      startInlineSortQuiz(filteredTimeline());
      return;
    }
    if (d.tlSortClose) {
      tlSortQuiz = null;
      render();
      return;
    }
    if (d.tlSortCheck && tlSortQuiz) {
      tlSortQuiz.checked = true;
      render();
      return;
    }
    if (d.tlSortMove !== undefined && tlSortQuiz) {
      const i = Number(d.tlSortMove);
      const j = i + Number(d.tlSortDir);
      if (j >= 0 && j < tlSortQuiz.ids.length) {
        [tlSortQuiz.ids[i], tlSortQuiz.ids[j]] = [tlSortQuiz.ids[j], tlSortQuiz.ids[i]];
        tlSortQuiz.checked = false;
        render();
      }
      return;
    }
  });

  document.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'tlTopic') {
      timeFilter.topic = e.target.value;
      if (timeFilter.topic !== 'peace') tlSubtopic = '';
      tlSortQuiz = null;
      render();
    } else if (id === 'tlCategory') {
      timeFilter.category = e.target.value;
      tlSortQuiz = null;
      render();
    } else if (id === 'tlStart') {
      timeFilter.start = e.target.value;
      tlSortQuiz = null;
      render();
    } else if (id === 'tlEnd') {
      timeFilter.end = e.target.value;
      tlSortQuiz = null;
      render();
    }
  });

  let tlSearchTimer;
  document.addEventListener('input', e => {
    if (e.target.id !== 'tlSearch') return;
    const val = e.target.value;
    const pos = e.target.selectionStart;
    clearTimeout(tlSearchTimer);
    tlSearchTimer = setTimeout(() => {
      timeFilter.q = val;
      tlSortQuiz = null;
      render();
      const inp = document.getElementById('tlSearch');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(pos, pos);
      }
    }, 180);
  });
})();
