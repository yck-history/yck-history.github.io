/* 歷史研習室 — 15 屆 HKDSE 歷屆試題分類、命題趨勢與 2027 推算模組 */
(function () {
  'use strict';

  const TOPICS = [
    { id: '香港', label: '香港', part: '甲部', short: '香港', studyId: 'hk' },
    { id: '中國', label: '中國現代化', part: '甲部', short: '中國', studyId: 'china' },
    { id: '日本', label: '日本與東南亞', part: '甲部', short: '日本/東南亞', studyId: 'japan' },
    { id: '兩次大戰', label: '兩次世界大戰', part: '乙部', short: '兩次大戰', studyId: 'wars' },
    { id: '戰後衝突與和平', label: '戰後衝突與和平', part: '乙部', short: '戰後衝突', studyId: 'peace' },
    { id: '歐洲經濟統合', label: '歐洲經濟統合', part: '乙部', short: '歐洲統合', studyId: 'europe' },
    { id: '社會文化國際協作', label: '社會文化國際協作', part: '乙部', short: '社會文化', studyId: 'cooperation' }
  ];
  const TOPIC_LABEL = Object.fromEntries(TOPICS.map(t => [t.id, t.label]));
  const TOPIC_STUDY = Object.fromEntries(TOPICS.map(t => [t.id, t.studyId]));

  const P1_QTYPES = [
    '評估／立場論證', '態度／看法／觀點', '特徵／性質', '因果／影響／原因',
    '主要信息／漫畫解讀', '比較異同', '目的／動機', '情境代入／辨識',
    '公允／偏見／準確性', '用處與局限'
  ];
  const P2_QTYPES = [
    '在哪些方面／討論因素', '相對重要性／主因', '評估成效／作用', '在甚麼程度上',
    '雙主項／雙重任務', '比較異同', '轉變與延續', '多於／而非', '追溯並解釋', '轉捩點'
  ];
  const SRC_TYPES = ['文字資料', '漫畫', '數據／統計表', '地圖／年表', '海報／宣傳畫／照片'];

  // 22 core HKDSE syllabus checkpoints for gap radar
  const SUBTOPIC_TRACKERS = [
    { group: '甲部・香港', name: '政治行政與代議政制', topic: '香港', kws: ['政治', '管治', '行政', '華人', '立法局', '代議', '憲制', '前途'] },
    { group: '甲部・香港', name: '經濟轉型（轉口／工業／金融）', topic: '香港', kws: ['經濟', '工業', '金融', '貿易', '轉口', '基建', '航運'] },
    { group: '甲部・香港', name: '社會民生、都市化與中外文化', topic: '香港', kws: ['社會', '民生', '房屋', '都市化', '文化', '電影', '娛樂', '教育', '中西'] },
    { group: '甲部・中國', name: '晚清改革與辛亥革命', topic: '中國', kws: ['晚清', '清末', '新政', '洋務', '維新', '辛亥', '1911'] },
    { group: '甲部・中國', name: '五四運動與民初政局', topic: '中國', kws: ['五四', '新文化', '軍閥', '袁世凱', '1919'] },
    { group: '甲部・中國', name: '南京十年、抗戰與國共關係', topic: '中國', kws: ['南京', '1927', '1928', '抗日', '抗戰', '國共', '內戰', '共產主義革命'] },
    { group: '甲部・中國', name: '建國初期與毛時代（1949–78）', topic: '中國', kws: ['1949', '1953', '毛澤東', '社會主義', '大躍進', '文化大革命', '公私合營'] },
    { group: '甲部・中國', name: '改革開放與現代外交（1978後）', topic: '中國', kws: ['改革開放', '1978', '鄧小平', '經濟特區', '亞洲國家'] },
    { group: '甲部・日本／東南亞', name: '明治後期至大正民主（1900–29）', topic: '日本', kws: ['明治', '大正', '政黨', '日俄', '首三十年', '1900'] },
    { group: '甲部・日本／東南亞', name: '軍國主義擴張與侵略（1930–45）', topic: '日本', kws: ['軍國', '1931', '九一八', '侵略', '軍事擴張'] },
    { group: '甲部・日本／東南亞', name: '戰後重建、經濟奇蹟與對亞關係', topic: '日本', kws: ['戰後', '1945', '1952', '經濟奇蹟', '美軍', '盟軍佔領', '亞洲國家', '經濟起飛'] },
    { group: '甲部・日本／東南亞', name: '東南亞去殖民化與東盟合作', topic: '日本', kws: ['東南亞', '東盟', '非殖民', '去殖民', '獨立'], anyTopic: true },
    { group: '乙部・兩次大戰', name: '一戰成因與戰前危機（1900–14）', topic: '兩次大戰', kws: ['一戰', '1914', '1900', '同盟', '巴爾幹', '波斯尼亞', '軍備'] },
    { group: '乙部・兩次大戰', name: '巴黎和會、國聯與1920s維和', topic: '兩次大戰', kws: ['巴黎和會', '凡爾賽', '國聯', '國際聯盟', '集體安全', '羅迦諾', '1920'] },
    { group: '乙部・兩次大戰', name: '大蕭條、極權主義與綏靖（1930s）', topic: '兩次大戰', kws: ['極權', '納粹', '法西斯', '綏靖', '1929', '1930', '大蕭條', '慕尼黑'] },
    { group: '乙部・兩次大戰', name: '二戰影響、戰後新秩序與兩戰比較', topic: '兩次大戰', kws: ['兩次世界大戰', '新秩序', '戰後秩序', '二戰後', '1945'] },
    { group: '乙部・戰後衝突', name: '冷戰起源、危機與終結（1945–91）', topic: '戰後衝突與和平', kws: ['冷戰', '美蘇', '柏林', '古巴', '緩和', '核戰', '戈巴卓夫', '蘇聯'] },
    { group: '乙部・戰後衝突', name: '以阿衝突與中東和平進程', topic: '戰後衝突與和平', kws: ['以阿', '阿以', '以色列', '巴勒斯坦', '中東', '阿拉法特'] },
    { group: '乙部・戰後衝突', name: '南非種族隔離與結束', topic: '戰後衝突與和平', kws: ['南非', '種族隔離', '曼德拉'] },
    { group: '乙部・戰後衝突', name: '巴爾幹／前南斯拉夫種族衝突', topic: '戰後衝突與和平', kws: ['巴爾幹', '南斯拉夫'] },
    { group: '乙部・國際合作', name: '歐洲經濟統合（煤鋼→歐共體→歐盟）', topic: '歐洲經濟統合', kws: ['歐洲', '歐共體', '歐盟', '西歐', '煤鋼', '馬城', '統合'] },
    { group: '乙部・國際合作', name: '社會文化協作（人口／環保／醫療／科技）', topic: '社會文化國際協作', kws: ['人口', '資源', '環境', '環保', '醫療', '科技', '天花', '教科文', '社會及文化'] }
  ];

  // Expand compact tuple dataset loaded from trends-data.js
  const RAW = Array.isArray(window.HL_TRENDS_DATA) ? window.HL_TRENDS_DATA : [];
  const YEARS_DATA = RAW.map(([year, p1Format, p2Format, p1Arr, p2Arr]) => ({
    year, p1Format, p2Format,
    paper1: p1Arr.map(([q, theme, primaryTopic, topics, subtopic, period, sourceTypes, totalMarks, parts]) => ({
      year, paper: 1, q, theme, primaryTopic, topics, subtopic, period, sourceTypes, totalMarks,
      parts: parts.map(([part, marks, prompt, qtypes, ok, cancelled]) => ({
        part, marks, prompt, qtypes, usesOwnKnowledge: !!ok, cancelled: !!cancelled
      }))
    })),
    paper2: p2Arr.map(([q, marks, prompt, primaryTopic, topics, subtopic, period, isCross, qtypes]) => ({
      year, paper: 2, q, marks, prompt, primaryTopic, topics, subtopic, period,
      isCrossTopic: !!isCross, qtypes
    }))
  }));

  const ALL_P1 = YEARS_DATA.flatMap(y => y.paper1);
  const ALL_P2 = YEARS_DATA.flatMap(y => y.paper2);
  const ALL_P1_PARTS = ALL_P1.flatMap(q =>
    q.parts.filter(p => !p.cancelled).map(p => ({ ...p, year: q.year, q: q.q, primaryTopic: q.primaryTopic, theme: q.theme }))
  );

  // Module state
  const state = {
    tab: 'overview',   // 'overview' | 'topics' | 'qtypes' | 'forecast' | 'mocks' | 'bank'
    tPaper: '1',       // '1' | '2' | 'both'
    tRange: 'all',     // 'all' | '2018' | '2022'
    tIncludeSec: false,
    drillCell: null,   // { year, topic }
    qtPaper: '1',      // '1' | '2'
    fPaper: 'all',
    fTopic: 'all',
    fQtype: 'all',
    fSource: 'all',
    fYear: 'all',
    fQuery: '',
    mPaper: 'all',     // 'all' | '1' | '2'
    mSlot: 'all',      // 'all' | 'A'..'D' | 'Q1'..'Q7'
    mType: 'all',      // Paper 2 canonical qtype filter
    mQuery: '',
    mPrintWithGuide: false
  };

  function safeEsc(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function getFilteredYears(range) {
    if (range === '2018') return YEARS_DATA.filter(y => y.year >= 2018);
    if (range === '2022') return YEARS_DATA.filter(y => y.year >= 2022);
    return YEARS_DATA;
  }

  function matchTopic(q, topicId, includeSec) {
    return includeSec ? q.topics.includes(topicId) : q.primaryTopic === topicId;
  }

  // Cross-link lookup against website's loaded past-paper essay bank `R`
  function findSiteBankRecords(item) {
    if (typeof R === 'undefined' || !Array.isArray(R) || !R.length) return [];
    const qStr = String(item.q);
    if (item.paper === 2) {
      const exact = R.filter(r =>
        Number(r.year) === item.year &&
        Number(r.paper) === 2 &&
        String(r.q || '').replace(/^Q/i, '').trim() === qStr
      );
      if (exact.length) return exact;
      const rx = new RegExp('^' + qStr + '(?:\\D|$)');
      return R.filter(r =>
        Number(r.year) === item.year &&
        Number(r.paper) === 2 &&
        rx.test(String(r.q || '').replace(/^Q/i, '').trim())
      );
    }
    const rx1 = new RegExp('^' + qStr + '(?:\\(|$|\\s)');
    return R.filter(r =>
      Number(r.year) === item.year &&
      Number(r.paper) === 1 &&
      rx1.test(String(r.q || '').replace(/^Q/i, '').trim())
    );
  }

  // =========================================================================
  // TAB 1: OVERVIEW & EXAM FORMAT EVOLUTION
  // =========================================================================
  function renderOverview() {
    const srcStats = SRC_TYPES.map(st => {
      const allC = ALL_P1.filter(q => q.sourceTypes.includes(st)).length;
      const recC = ALL_P1.filter(q => q.year >= 2022 && q.sourceTypes.includes(st)).length;
      return { name: st, allC, allP: Math.round(allC / Math.max(1, ALL_P1.length) * 100), recC, recP: Math.round(recC / 20 * 100) };
    });

    const cp2023P2 = [
      { q: 'Q4 兩次世界大戰（極權破壞和約）', pct: 79.1, color: '#167466' },
      { q: 'Q3 日本（二戰結束後的轉變）', pct: 60.3, color: '#2b6cb0' },
      { q: 'Q1 香港（經濟發展與都市化）', pct: 29.0, color: '#b78126' },
      { q: 'Q7 跨課題（敵對走向合作）', pct: 22.6, color: '#6b46c1' },
      { q: 'Q2 中國（1978年後對亞洲外交）', pct: 4.1, color: '#c05621' },
      { q: 'Q6 社會文化協作（國際障礙）', pct: 3.8, color: '#2f855a' },
      { q: 'Q5 以阿衝突（影響關係因素）', pct: 1.1, color: '#64748b' }
    ];

    const eras = [
      { span: '2012–2013', p1: '4 題全必答｜1 小時 45 分｜共 50 分', p2: '7 選 2｜1 小時 15 分｜每題 15 分', note: '早期制式；每題卷一 10–15 分不等' },
      { span: '2014–2017', p1: '4 題全必答｜1 小時 45 分｜共 50 分', p2: '7 選 2｜延長至 1 小時 30 分｜每題 15 分', note: '卷二加時 15 分鐘，深化正反論證要求' },
      { span: '2018–2020', p1: '4 題全必答｜延長至 2 小時｜每題 15 分（60 分）', p2: '7 選 2｜1 小時 30 分｜升至每題 25 分', note: '現代評核標準成形（2020 卷一 Q2(c) 8 分取消）' },
      { span: '2021–2024', p1: '精簡為「4 選 3」｜1 小時 45 分（45 分）', p2: '7 選 2｜1 小時 30 分｜每題 25 分', note: '疫情精簡安排，考生可迴避較弱甲／乙部大題' },
      { span: '2025–2026（現行）', p1: '全面回復「4 題全必答」｜2 小時｜滿分 60 分', p2: '7 選 2｜1 小時 30 分｜每題 25 分（Q7 穩採二選一）', note: '2027 預期沿用：卷一無法「跳課題」，且增設中段個人所知小題' }
    ];

    return `
      <section class="tp-kpi-grid">
        <div class="tp-kpi">
          <div class="tp-kpi-label">核對官方年份</div>
          <div class="tp-kpi-val">${YEARS_DATA.length} 屆</div>
          <div class="tp-kpi-sub">2012–2026 全數官方原卷</div>
        </div>
        <div class="tp-kpi">
          <div class="tp-kpi-label">卷一歷史資料題</div>
          <div class="tp-kpi-val teal">${ALL_P1.length} 大題</div>
          <div class="tp-kpi-sub">共 ${ALL_P1_PARTS.length} 道有效分題（不含 2020 Q2c）</div>
        </div>
        <div class="tp-kpi">
          <div class="tp-kpi-label">卷二論述題</div>
          <div class="tp-kpi-val indigo">${ALL_P2.length} 題</div>
          <div class="tp-kpi-sub">15 屆 × 每年 7 題標準架構</div>
        </div>
        <div class="tp-kpi">
          <div class="tp-kpi-label">卷一甲乙部鐵律</div>
          <div class="tp-kpi-val green">100%</div>
          <div class="tp-kpi-sub">連續 15 屆嚴格「甲 2 題＋乙 2 題」</div>
        </div>
      </section>

      <section class="tp-card">
        <div class="tp-card-head">
          <h2>📌 15 屆官方原卷核心發現（直指 2027 備考重點）</h2>
          <button type="button" class="tp-btn-sm primary noprint" data-tp-tab="forecast">直達 2027 趨勢推算 →</button>
        </div>
        <div class="tp-grid-3">
          <div class="tp-subcard">
            <div class="tp-subcard-title"><span class="tp-badge tp-badge-high">卷一空窗</span> 日本已連續 3 年缺席卷一</div>
            <p>2024、2025、2026 連續三屆卷一甲部均出「香港＋中國」，<strong>日本自 2023 後已空窗 3 年</strong>（15 年歷史中最長空窗極限即為 3 年），2027 回歸卷一訊號極強。</p>
          </div>
          <div class="tp-subcard">
            <div class="tp-subcard-title"><span class="tp-badge tp-badge-med">史料劇變</span> 年表／地圖暴升至 50%</div>
            <p>2012–2021 年僅出現 1 次年表／地圖，但 <strong>2022–2026 暴升至 10/20 題（50%）</strong>；漫畫穩佔 <strong>35%–38%</strong>，且 2025–2026 新增中段 <code class="tp-code">(i)1分+(ii)3分</code> 個人所知分題。</p>
          </div>
          <div class="tp-subcard">
            <div class="tp-subcard-title"><span class="tp-badge tp-badge-info">卷二輪動</span> 歐統與南非長期空窗</div>
            <p>卷二 Q1–Q5 高度固定（港／中／日／兩戰／冷戰）；Q6 在 2024–2026 連考巴爾幹、以阿、社文後，<strong>歐洲經濟統合（獨立題空窗 4 年）與南非種族隔離（獨立題空窗 7 年）</strong>成為 2027 最大焦點。</p>
          </div>
        </div>
      </section>

      <section class="tp-card">
        <div class="tp-card-head">
          <h2>🕰️ HKDSE 歷史科考制演變（2012–2026 官方封面核實）</h2>
          <span class="tp-badge tp-badge-high">2025–2026 已回復「卷一 4 題全必答」</span>
        </div>
        <div class="tp-table-wrap">
          <table class="tp-table">
            <thead>
              <tr>
                <th>時期</th>
                <th>卷一（佔 60%）</th>
                <th>卷二（佔 40%）</th>
                <th>對考生策略影響</th>
              </tr>
            </thead>
            <tbody>
              ${eras.map((e, i) => `
                <tr class="${i === eras.length - 1 ? 'tp-era-current' : ''}">
                  <td style="white-space:nowrap">${i === eras.length - 1 ? `<span class="tp-badge tp-badge-info sq">${safeEsc(e.span)}</span>` : safeEsc(e.span)}</td>
                  <td>${safeEsc(e.p1)}</td>
                  <td>${safeEsc(e.p2)}</td>
                  <td class="tp-small-muted">${safeEsc(e.note)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="tp-grid-2">
        <div class="tp-card">
          <div class="tp-card-head">
            <h3>📄 卷一史料類型轉變（全 15 屆 vs 近 5 屆）</h3>
            <span class="tp-small-muted">每大題含多類史料</span>
          </div>
          <div class="tp-bar-list">
            ${srcStats.map(s => {
              const diff = s.recP - s.allP;
              const badge = diff >= 8 ? `<span class="tp-badge tp-badge-high sq">▲ +${diff}%</span>`
                          : diff <= -8 ? `<span class="tp-badge tp-badge-soft sq">▼ ${diff}%</span>`
                          : `<span class="tp-badge tp-badge-ok sq">● 穩定</span>`;
              return `
                <div class="tp-bar-item">
                  <div class="tp-bar-head">
                    <strong>${safeEsc(s.name)}</strong>
                    <div class="tp-bar-meta">
                      <span class="tp-small-muted">15屆 ${s.allP}% (${s.allC}/60)</span>
                      <strong>近5屆 ${s.recP}% (${s.recC}/20)</strong>
                      ${badge}
                    </div>
                  </div>
                  <div class="tp-bar-track thin"><div class="tp-bar-fill muted" style="width:${s.allP}%"></div></div>
                  <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${s.recP}%"></div></div>
                </div>`;
            }).join('')}
          </div>
        </div>

        <div class="tp-card">
          <div class="tp-card-head">
            <h3>👥 官方考生選題分佈參考（2023 考評局報告）</h3>
            <span class="tp-small-muted">卷二 7 選 2（合計 200%）</span>
          </div>
          <p class="tp-small-muted" style="margin:0 0 12px">摘自考評局 2023 考生表現報告：超過 79% 考生集中作答「兩次大戰」與「日本」，而中東／社會文化／中國外交選答率不足 5%。</p>
          <div class="tp-bar-list">
            ${cp2023P2.map(r => `
              <div class="tp-bar-item">
                <div class="tp-bar-head">
                  <span>${safeEsc(r.q)}</span>
                  <strong class="tp-mono">${r.pct}%</strong>
                </div>
                <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${Math.min(100, r.pct)}%;background:${r.color}"></div></div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // TAB 2: TOPIC TREND MATRIX (15 YEARS × 7 TOPICS) + 22-SUBTOPIC GAP RADAR
  // =========================================================================
  function renderTopicsTab() {
    const yrs = getFilteredYears(state.tRange);
    const getItemsForYear = (y) => {
      if (state.tPaper === '1') return y.paper1;
      if (state.tPaper === '2') return y.paper2;
      return [...y.paper1, ...y.paper2];
    };

    const colTotals = {};
    const colLastYear = {};
    for (const t of TOPICS) {
      colTotals[t.id] = 0;
      colLastYear[t.id] = null;
    }
    const rows = yrs.map(y => {
      const items = getItemsForYear(y);
      const counts = {};
      for (const t of TOPICS) {
        const hits = items.filter(q => matchTopic(q, t.id, state.tIncludeSec));
        counts[t.id] = hits.length;
        colTotals[t.id] += hits.length;
        if (hits.length > 0) colLastYear[t.id] = y.year;
      }
      return { year: y.year, total: items.length, counts };
    });

    let drillHtml = '';
    if (state.drillCell) {
      const yObj = YEARS_DATA.find(y => y.year === state.drillCell.year);
      const list = yObj ? getItemsForYear(yObj).filter(q => matchTopic(q, state.drillCell.topic, state.tIncludeSec)) : [];
      drillHtml = `
        <section class="tp-drill-box">
          <div class="tp-card-head" style="margin-bottom:0">
            <div class="tp-tag-row">
              <span class="tp-badge tp-badge-info mono">${state.drillCell.year} 年</span>
              <h3>${safeEsc(TOPIC_LABEL[state.drillCell.topic])} — 共 ${list.length} 題</h3>
            </div>
            <button type="button" class="tp-btn-sm noprint" data-tp-clear-drill="1">✕ 關閉檢視</button>
          </div>
          <div class="tp-qlist">
            ${list.map(renderQuestionCard).join('')}
          </div>
        </section>`;
    }

    const radarRows = SUBTOPIC_TRACKERS.map(tr => {
      const p1Hits = [], p2Hits = [];
      for (const y of YEARS_DATA) {
        for (const q of y.paper1) {
          const blob = `${q.theme} ${q.subtopic} ${q.period} ${q.parts.map(p => p.prompt).join(' ')}`;
          if ((tr.anyTopic || q.topics.includes(tr.topic)) && tr.kws.some(k => blob.includes(k))) {
            p1Hits.push({ year: y.year, q: q.q });
          }
        }
        for (const q of y.paper2) {
          const blob = `${q.prompt} ${q.subtopic} ${q.period}`;
          if ((tr.anyTopic || q.topics.includes(tr.topic)) && tr.kws.some(k => blob.includes(k))) {
            p2Hits.push({ year: y.year, q: q.q });
          }
        }
      }
      const lastP1 = p1Hits.length ? p1Hits[p1Hits.length - 1].year : null;
      const lastP2 = p2Hits.length ? p2Hits[p2Hits.length - 1].year : null;
      const lastAny = Math.max(lastP1 || 0, lastP2 || 0) || null;
      const gap = lastAny ? 2026 - lastAny : 99;
      return { ...tr, p1Hits, p2Hits, lastP1, lastP2, lastAny, gap };
    });

    return `
      <section class="tp-card">
        <div class="tp-controls-row">
          <div class="tp-pill-group">
            <span class="tp-pill-label">卷別：</span>
            <button type="button" class="tp-pill ${state.tPaper === '1' ? 'active' : ''}" data-tp-paper="1">卷一資料題（60）</button>
            <button type="button" class="tp-pill ${state.tPaper === '2' ? 'active' : ''}" data-tp-paper="2">卷二論述題（105）</button>
            <button type="button" class="tp-pill ${state.tPaper === 'both' ? 'active' : ''}" data-tp-paper="both">兩卷合計（165）</button>
          </div>
          <div class="tp-pill-group">
            <span class="tp-pill-label">區間：</span>
            <button type="button" class="tp-pill ${state.tRange === 'all' ? 'active' : ''}" data-tp-range="all">全部 15 屆</button>
            <button type="button" class="tp-pill ${state.tRange === '2018' ? 'active' : ''}" data-tp-range="2018">2018–26 新制</button>
            <button type="button" class="tp-pill ${state.tRange === '2022' ? 'active' : ''}" data-tp-range="2022">近 5 屆</button>
            <label class="tp-check-inline">
              <input type="checkbox" id="tpChkIncludeSec" ${state.tIncludeSec ? 'checked' : ''}>
              含跨課題兼涉
            </label>
          </div>
        </div>
        <p class="tp-hint">💡 <strong>互動用法：</strong>點擊下表任何有數字的格子，即可即時展開該年份該課題的官方完整試題，並一鍵跳往本站「考場精簡版範文與拆題」。</p>
      </section>

      <section class="tp-card">
        <div class="tp-table-wrap">
          <table class="tp-table center">
            <thead>
              <tr>
                <th class="tp-heat-sticky">年份</th>
                ${TOPICS.map(t => `<th><div style="font-size:10.5px;font-weight:500;opacity:.75">${t.part}</div>${safeEsc(t.short)}</th>`).join('')}
                <th>合計</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr>
                  <td class="tp-heat-sticky">${r.year}</td>
                  ${TOPICS.map(t => {
                    const n = r.counts[t.id];
                    const cls = n === 0 ? 'tp-heat-0' : n === 1 ? 'tp-heat-1' : n === 2 ? 'tp-heat-2' : 'tp-heat-3';
                    const sel = state.drillCell && state.drillCell.year === r.year && state.drillCell.topic === t.id ? 'selected' : '';
                    return `<td><button type="button" class="tp-heat-btn ${cls} ${sel}" ${n ? `data-tp-drill-year="${r.year}" data-tp-drill-topic="${t.id}"` : 'disabled'}>${n || '—'}</button></td>`;
                  }).join('')}
                  <td class="tp-mono tp-small-muted" style="font-weight:700">${r.total}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr>
                <td class="tp-heat-sticky">總計題數</td>
                ${TOPICS.map(t => `<td class="tp-mono" style="color:#167466;font-size:14px">${colTotals[t.id]}</td>`).join('')}
                <td class="tp-mono">${rows.reduce((a, b) => a + b.total, 0)}</td>
              </tr>
              <tr>
                <td class="tp-heat-sticky tp-small-muted">最近出題</td>
                ${TOPICS.map(t => {
                  const ly = colLastYear[t.id];
                  const gap = ly ? 2026 - ly : 99;
                  const cls = gap >= 3 ? 'tp-badge-high' : gap >= 1 ? 'tp-badge-med' : 'tp-badge-soft';
                  return `<td><span class="tp-badge ${cls} sq mono">${ly ? `${ly}${gap >= 2 ? ` (空${gap}年)` : ''}` : '未出'}</span></td>`;
                }).join('')}
                <td class="tp-small-muted">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      ${drillHtml}

      <section class="tp-card">
        <div class="tp-card-head">
          <h2>🧭 22 項核心細分專題「最後出題年份與空窗雷達」</h2>
          <div class="tp-tag-row">
            <span class="tp-badge tp-badge-high">空窗 ≥3 年（高熱點）</span>
            <span class="tp-badge tp-badge-med">空窗 1–2 年（輪動區）</span>
            <span class="tp-badge tp-badge-soft">2026 剛考</span>
          </div>
        </div>
        <div class="tp-table-wrap">
          <table class="tp-table">
            <thead>
              <tr>
                <th>所屬單元</th>
                <th>核心細分專題</th>
                <th>卷一歷屆出題（近 4 次）</th>
                <th>卷二歷屆出題（近 4 次）</th>
                <th style="text-align:right">兩卷最近出現</th>
              </tr>
            </thead>
            <tbody>
              ${radarRows.map(r => {
                const p1Str = r.p1Hits.length ? r.p1Hits.slice(-4).map(x => `${x.year}Q${x.q}`).join('、') : '—';
                const p2Str = r.p2Hits.length ? r.p2Hits.slice(-4).map(x => `${x.year}Q${x.q}`).join('、') : '—';
                const gCls = r.gap >= 3 ? 'tp-badge-high' : r.gap >= 1 ? 'tp-badge-med' : 'tp-badge-soft';
                const gTxt = r.lastAny ? (r.gap === 0 ? '2026 剛考' : `${r.lastAny}（空 ${r.gap} 年）`) : '15年未出';
                return `
                  <tr>
                    <td class="tp-small-muted" style="white-space:nowrap">${safeEsc(r.group)}</td>
                    <td style="font-weight:700">${safeEsc(r.name)}</td>
                    <td class="tp-mono tp-small-muted">${r.p1Hits.length ? `(${r.p1Hits.length}) ${p1Str}` : '—'}</td>
                    <td class="tp-mono tp-small-muted">${r.p2Hits.length ? `(${r.p2Hits.length}) ${p2Str}` : '—'}</td>
                    <td style="text-align:right;white-space:nowrap"><span class="tp-badge ${gCls} mono">${gTxt}</span></td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // TAB 3: QUESTION TYPES & SOURCE TYPES ANALYSIS
  // =========================================================================
  function renderQtypesTab() {
    const isP1 = state.qtPaper === '1';
    const qtList = isP1 ? P1_QTYPES : P2_QTYPES;
    const itemsAll = isP1 ? ALL_P1_PARTS : ALL_P2;
    const itemsRec = itemsAll.filter(x => x.year >= 2022);

    const rows = qtList.map(qt => {
      const allC = itemsAll.filter(x => x.qtypes.includes(qt)).length;
      const recC = itemsRec.filter(x => x.qtypes.includes(qt)).length;
      const allP = Math.round(allC / Math.max(1, itemsAll.length) * 100);
      const recP = Math.round(recC / Math.max(1, itemsRec.length) * 100);
      return { qt, allC, recC, allP, recP, diff: recP - allP };
    }).sort((a, b) => b.allC - a.allC);
    const maxAll = Math.max(1, ...rows.map(r => r.allC));

    const yrRows = YEARS_DATA.map(y => {
      const pool = isP1
        ? y.paper1.flatMap(q => q.parts.filter(p => !p.cancelled))
        : y.paper2;
      const counts = {};
      for (const qt of qtList) counts[qt] = pool.filter(x => x.qtypes.includes(qt)).length;
      return { year: y.year, total: pool.length, counts };
    });

    return `
      <section class="tp-card">
        <div class="tp-controls-row">
          <div class="tp-pill-group">
            <span class="tp-pill-label">切換題型分類體系：</span>
            <button type="button" class="tp-pill ${isP1 ? 'active' : ''}" data-tp-qtpaper="1">卷一資料題 10 大題型（${ALL_P1_PARTS.length} 有效分題）</button>
            <button type="button" class="tp-pill ${!isP1 ? 'active' : ''}" data-tp-qtpaper="2">卷二論述題 10 大題型（105 題）</button>
          </div>
          <span class="tp-small-muted">分類標準對齊《歷史科答題技巧筆記》· 點擊題型名稱直達對應試題</span>
        </div>
      </section>

      <section class="tp-card">
        <div class="tp-card-head">
          <h2>${isP1 ? '卷一資料題 10 大題型' : '卷二論述題 10 大題型（含雙主項／雙重任務）'}：全 15 屆 vs 近 5 屆（2022–2026）對比</h2>
          <span class="tp-small-muted">註：單題可兼跨 2 項題型，百分比合計可逾 100%</span>
        </div>
        <div class="tp-bar-list">
          ${rows.map(r => {
            const trendTag = r.diff >= 5 ? `<span class="tp-badge tp-badge-high sq">▲ 近年升溫 (+${r.diff}%)</span>`
                           : r.diff <= -5 ? `<span class="tp-badge tp-badge-soft sq">▼ 近年回落 (${r.diff}%)</span>`
                           : `<span class="tp-badge tp-badge-ok sq">● 高頻常態</span>`;
            return `
              <div class="tp-qt-row">
                <div class="tp-bar-head">
                  <button type="button" class="tp-qt-jump" data-tp-jump-qtype="${safeEsc(r.qt)}" data-tp-jump-paper="${state.qtPaper}">${safeEsc(r.qt)} →</button>
                  <div class="tp-bar-meta">
                    <span class="tp-small-muted">全15屆：${r.allC}題 (${r.allP}%)</span>
                    <strong>近5屆：${r.recC}題 (${r.recP}%)</strong>
                    ${trendTag}
                  </div>
                </div>
                <div class="tp-dual-bars">
                  <div class="tp-bar-track thin" title="全15屆相對頻率">
                    <div class="tp-bar-fill secondary" style="width:${Math.round(r.allC / maxAll * 100)}%"></div>
                  </div>
                  <div class="tp-bar-track" title="近5屆佔比">
                    <div class="tp-bar-fill" style="width:${Math.min(100, Math.round(r.recP * 1.4))}%"></div>
                  </div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </section>

      <section class="tp-grid-2">
        <div class="tp-card">
          <div class="tp-card-head"><h3>🆕 卷一最新出題結構變化（2025–2026 實證）</h3></div>
          <ul class="tp-list">
            <li><strong>「中段個人所知題」常態化：</strong>過往多僅在最後 8 分 <code class="tp-code">(c)</code> 題考個人所知，但 2025（Q1b 用處局限 4 分、Q3a(ii) 領土原因 3 分）與 2026（Q3b(ii) 3 分、Q4b(ii) 3 分）皆把 4 分題拆成 <code class="tp-code">(i) 1分資料＋(ii) 3分個人所知</code>。</li>
            <li><strong>「年表／地圖」成為主流史料：</strong>近 5 屆多達 <strong>10/20 題（50%）</strong>包含年表或歷史地圖，要求學生從多時期年表歸納「轉變趨勢」或「分期特徵」。</li>
            <li><strong>「用處與局限」捲土重來：</strong>2025 Q1(b) 與 2022 Q1(b) 均重現「用處與局限」，打破考生以為此題型絕跡的誤判。</li>
          </ul>
        </div>
        <div class="tp-card">
          <div class="tp-card-head">
            <h3>🆕 卷二最新出題結構變化（2024–2026 實證）</h3>
            <button type="button" class="tp-link-btn noprint" data-guide="guide-2-710">📘 雙主項答題指引 →</button>
          </div>
          <ul class="tp-list">
            <li><strong>Q7 連續三年採「(i)/(ii) 二選一」：</strong>2024（東盟／聯合國）、2025（東南亞／西歐外力）、2026（波斯尼亞危機／九一八事變），大大提升跨課題題的結構清晰度。</li>
            <li><strong>「雙主項／雙重任務」題幹成常態（2012–2026 共 19 題，近四年年年必考）：</strong>如 2024 Q4（政治轉變＋新秩序）、2025 Q1（自貿＋基建）、2025 Q4（1930s 威脅＋1940s 有否解除）、2026 Q6（環境＋醫療），本站已獨立升格為卷二第 10 大標準題型並設專章指引。</li>
            <li><strong>「轉捩點／分水嶺」於 2026 Q4 重現：</strong>自 2021 Q7 後相隔 5 年重返卷二（1929 年是否歐洲和平與繁榮的分水嶺），2027 須防範「比較異同」及「轉捩點」延續。</li>
          </ul>
        </div>
      </section>

      <section class="tp-card">
        <div class="tp-card-head"><h2>📅 ${isP1 ? '卷一' : '卷二'}逐年題型分布熱力表（2012–2026）</h2></div>
        <div class="tp-table-wrap">
          <table class="tp-table center" style="min-width:760px">
            <thead>
              <tr>
                <th class="tp-heat-sticky">年份</th>
                ${qtList.map(q => `<th>${safeEsc(q.split('／')[0])}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${yrRows.map(r => `
                <tr>
                  <td class="tp-heat-sticky">${r.year}</td>
                  ${qtList.map(qt => {
                    const n = r.counts[qt];
                    const cls = n === 0 ? 'tp-heat-0' : n === 1 ? 'tp-heat-1' : n <= 3 ? 'tp-heat-2' : 'tp-heat-3';
                    return `<td><span class="tp-heat-span ${cls}">${n || '—'}</span></td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // TAB 4: 2027 HKDSE EMPIRICAL FORECAST & REVISION STRATEGY
  // =========================================================================
  function renderForecastTab() {
    const p1Forecast = [
      {
        mockSlot: 'A',
        slot: '卷一・甲部題位 A',
        prob: '極高機率 🔥🔥🔥',
        probCls: 'tp-badge-high',
        topic: '日本現代化（戰後經濟重建與對外關係 ／ 或 大正政黨與軍國主義）',
        studyId: 'japan',
        filterTopic: '日本',
        hasCartoon: true,
        evidence: '2024、2025、2026 連續 3 屆卷一甲部皆為「香港＋中國」，日本已空窗 3 年（上次 2023 Q2）；15 屆歷史中日本從未連續缺席超過 3 年（前一次 2016–18 空窗 3 年後於 2019 強勢回歸）。',
        angles: ['戰後美軍佔領民主化與 1950–80s 經濟奇蹟（數據表／漫畫）', '1920–30s 政黨政治崩潰與軍部擴張（年表／文字史料）', '戰後日本與亞洲鄰國或美國之關係演變']
      },
      {
        mockSlot: 'B',
        slot: '卷一・甲部題位 B',
        prob: '高機率 🔥🔥',
        probCls: 'tp-badge-med',
        topic: '香港（戰後政制／社會民生／文化）或 中國（建國後社會主義建設／外交）',
        studyId: 'hk',
        filterTopic: '香港',
        hasCartoon: true,
        evidence: '香港近 3 年連考（2024 電影文化、2025 1950–60s 社會經濟、2026 1900–26 早期航運），戰後政制行政與 1970–90s 民生轉變空間仍大；中國近 3 年已輪考南京十年(2024)、五四(2025)、改革開放(2026)，1949–76 社會主義探索及中美外交成為最明顯空窗。',
        angles: ['香港：1967–97 管治轉型、房屋民生與中西文化互動', '中國：1949–76 建國初期／毛時代現代化與外交突破（1971 聯合國／1972 尼克遜訪華）']
      },
      {
        mockSlot: 'C',
        slot: '卷一・乙部題位 C（必出槽）',
        prob: '鐵律必考 100% 🔥🔥🔥',
        probCls: 'tp-badge-high',
        topic: '兩次世界大戰：1930 年代極權擴張與綏靖 ／ 或 1920 年代國聯集體安全',
        studyId: 'wars',
        filterTopic: '兩次大戰',
        hasCartoon: true,
        evidence: '15 屆 100% 必考兩次大戰！2025 剛考一戰前後及巴黎和會、2026 剛考一戰前（1900–13）列強危機，連續 2 年聚焦一戰後，2027 輪動回到「1930s 綏靖政策、極權主義與二戰爆發」或「1920s 國聯維和與裁軍會議」機率極高。',
        angles: ['英法綏靖政策與慕尼黑協定（極常配合政治漫畫）', '德意極權主義擴張與集體安全崩潰（配合 1930s 年表）', '國際聯盟 1920s 成就與 1930s 失敗對比']
      },
      {
        mockSlot: 'D',
        slot: '卷一・乙部題位 D（輪動槽）',
        prob: '高機率雙焦點 🔥🔥🔥',
        probCls: 'tp-badge-high',
        topic: '冷戰（戰後衝突與和平） ⇄ 次熱門：社會文化國際協作',
        studyId: 'peace',
        filterTopic: '戰後衝突與和平',
        hasCartoon: true,
        evidence: '2020–2026 呈現驚人「單數年冷戰（2021、2023、2025）／雙數年歐統或社文（2020 歐統、2022 社文、2024 歐統、2026 歐統）」節奏！2026 剛考歐統，2027 首推冷戰回歸；同時「社會文化國際協作」已空窗卷一 4 年（上次 2022 WHO），必須防範爆冷。',
        angles: ['冷戰：1960s 危機（柏林圍牆／古巴導彈）或 1980s 冷戰終結（漫畫＋條約年表）', '社會文化協作：氣候環保（京都議定書）、人口糧食或科技協作（數據表＋海報）']
      }
    ];

    const p2Forecast = [
      { mockSlot: 'Q1', q: 'Q1 香港', studyId: 'hk', filterTopic: '香港', recent: '2024 戰前華人管治 · 2025 1978–97 經濟基建 · 2026 1950–70s 工業發展', hot: '戰後政治行政與代議政制演變（1945–97）／ 戰後社會民生與中西文化共存', tip: '連續 2 年考香港經濟史，2027 極大機會轉回「戰後政治／管治改革（六七暴動前後、麥理浩改革）」或「社會文化」。', tier: 'S' },
      { mockSlot: 'Q2', q: 'Q2 中國', studyId: 'china', filterTopic: '中國', recent: '2024 1921–49 中共革命 · 2025 1953–78 社會主義經濟 · 2026 1901–19 清末新政', hot: '1978 年後改革開放（經濟現代化成效與挑戰）／ 南京十年（1927–37）現代化評估', tip: '南京十年自 2019 Q2 後已空窗 7 年；1978 年改革開放自 2023（僅考亞洲外交）後亦未在卷二獨立評估經濟現代化。', tier: 'S' },
      { mockSlot: 'Q3', q: 'Q3 日本與東南亞', studyId: 'japan', filterTopic: '日本', recent: '2024 首30年 vs 尾30年 · 2025 1931–41 軍國主義 · 2026 1945–85 對亞洲關係', hot: '戰後日本經濟奇蹟（內因 vs 美國外力，1945–90s）／ 明治大正現代化 ／ 東南亞獨立與東盟', tip: '戰後經濟奇蹟（1950–80s）自 2020 Q3 後已 6 年未成卷二核心；同時留意東南亞自 2022 Q3 後在 Q3 空窗 4 年（2025 僅見於 Q7）。', tier: 'S' },
      { mockSlot: 'Q4', q: 'Q4 兩次大戰', studyId: 'wars', filterTopic: '兩次大戰', recent: '2024 二戰政治轉變與新秩序 · 2025 1930s 威脅與 1940s 解決 · 2026 1929 分水嶺', hot: '第一次世界大戰爆發成因（同盟／民族主義／軍備競賽相對重要性）／ 兩次大戰比較與集體安全', tip: '連續 4 屆（2023–2026）卷二 Q4 全聚焦戰間期與二戰，一戰成因獨立大題已空窗超過 10 年，2027 必須重點重溫！', tier: 'S' },
      { mockSlot: 'Q5', q: 'Q5 冷戰', studyId: 'peace', filterTopic: '戰後衝突與和平', recent: '2024 1962–85 核戰恐懼 · 2025 1979–90 蘇聯角色 · 2026 1950–79 國家利益', hot: '冷戰起源與責任（1945–53：雅爾塔、杜魯門主義、馬歇爾計劃、柏林封鎖）／ 1970s 緩和時期評估', tip: '2024–2026 已輪考中期、後期、中前期，唯有「1945–53 冷戰起源誰負較大責任」與「緩和時期成效」形成最明顯空窗。', tier: 'A' },
      { mockSlot: 'Q6', q: 'Q6 輪動專題', studyId: 'europe', filterTopic: '歐洲經濟統合', recent: '2024 巴爾幹衝突 · 2025 以阿衝突（聯合國） · 2026 社會文化（聯合國環保醫療）', hot: '⭐ 歐洲經濟統合（獨立題空窗 4 年！） ／ ⭐ 南非種族隔離結束（獨立題空窗 7 年！）', tip: 'Q6 連續三年避開「歐洲經濟統合」與「南非種族隔離」（歐統上次獨立題 2022 Q5；南非上次獨立題 2019 Q6），2027 雙雙高掛紅燈！', tier: 'S' },
      { mockSlot: 'Q7', q: 'Q7 二選一跨課題', studyId: 'wars', filterTopic: 'all', recent: '2024 東盟/聯合國 · 2025 東南亞/西歐外力 · 2026 波斯尼亞危機/九一八事變', hot: '兩位歷史人物角色比較 ／ 兩項重大條約或改革之比較 ／ 跨區域現代化或國際合作', tip: '近 3 年全採「(i)/(ii) 二選一」架構，2027 料續考跨地區共性命題，適合同時熟讀主題甲及乙的拔尖考生搶分。', tier: 'A' }
    ];

    return `
      <div class="tp-alert-warn">
        <strong>⚠️ 數據推算方法與教學聲明：</strong>以下 2027 趨勢估計嚴格依據 <strong>2012–2026 共 15 屆官方試卷</strong>的量化分布、各題位固定輪動律、近三年（2024–2026）已考避重規律及考制變化（2025–2026 回復卷一 4 題全必答）推導而成，旨在協助師生規劃備考優先次序與模擬卷命題，<strong>絕非押題保證</strong>。
      </div>

      <section class="tp-card">
        <div class="tp-card-head">
          <h2>🎯 2027 卷一（資料題｜預期維持 4 題全必答・2 小時・60 分）預測矩陣</h2>
          <div class="tp-pill-group">
            <span class="tp-badge tp-badge-info">15/15 年鐵律：甲部 2 題 ＋ 乙部 2 題</span>
            <button type="button" class="tp-btn-sm primary noprint" data-tp-open-mock-paper="1" data-tp-open-mock-slot="all">📝 瀏覽全部 16 道卷一模擬題 →</button>
          </div>
        </div>
        <div class="tp-grid-2">
          ${p1Forecast.map(c => `
            <article class="tp-fcard">
              <div class="tp-fcard-head">
                <span class="tp-fcard-slot">${safeEsc(c.slot)}</span>
                <span class="tp-badge ${c.probCls}">${safeEsc(c.prob)}</span>
              </div>
              <h3>${safeEsc(c.topic)}</h3>
              <p class="tp-fcard-body"><strong>數據依據：</strong>${safeEsc(c.evidence)}</p>
              <div class="tp-fcard-angles">
                <div class="tp-fcard-angles-title">建議重點操練切入點：</div>
                <ul class="tp-list">
                  ${c.angles.map(a => `<li>${safeEsc(a)}</li>`).join('')}
                </ul>
              </div>
              <div class="tp-fcard-links noprint">
                <button type="button" class="tp-open-essay-btn" data-tp-open-mock-paper="1" data-tp-open-mock-slot="${c.mockSlot}">📝 操練本題位 4 道模擬題 →</button>
                <button type="button" class="tp-link-btn" data-tp-go-study="${c.studyId}">📘 溫習課題筆記</button>
                <button type="button" class="tp-link-btn" data-tp-jump-topic="${safeEsc(c.filterTopic)}" data-tp-jump-paper="1">📚 歷屆卷一題</button>
                ${c.hasCartoon ? '<button type="button" class="tp-link-btn" data-nav="cartoons">🎞️ 漫畫微動畫</button>' : ''}
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <section class="tp-card">
        <div class="tp-card-head">
          <h2>✍️ 2027 卷二（論述題｜7 選 2・1.5 小時・每題 25 分）七題位逐題推算</h2>
          <div class="tp-pill-group">
            <span class="tp-small-muted">高頻核心：相對重要性 / 雙主項 / 評估成效</span>
            <button type="button" class="tp-btn-sm primary noprint" data-tp-open-mock-paper="2" data-tp-open-mock-slot="all">📝 瀏覽全部 28 道卷二模擬題 →</button>
          </div>
        </div>
        <div class="tp-grid-2">
          ${p2Forecast.map(c => `
            <article class="tp-fcard">
              <div class="tp-fcard-head">
                <span class="tp-fcard-slot" style="font-size:14px">${safeEsc(c.q)}</span>
                <span class="tp-badge ${c.tier === 'S' ? 'tp-badge-high' : 'tp-badge-med'}">${c.tier === 'S' ? 'S 級高空窗熱點' : 'A 級重點輪動'}</span>
              </div>
              <div class="tp-small-muted"><strong>近三年已考：</strong>${safeEsc(c.recent)}</div>
              <div class="tp-fcard-hot">📌 2027 焦點：${safeEsc(c.hot)}</div>
              <p class="tp-fcard-body">${safeEsc(c.tip)}</p>
              <div class="tp-fcard-links noprint">
                <button type="button" class="tp-open-essay-btn" data-tp-open-mock-paper="2" data-tp-open-mock-slot="${c.mockSlot}">📝 操練本題位 4 道模擬題 →</button>
                <button type="button" class="tp-link-btn" data-tp-go-study="${c.studyId}">📘 溫習課題筆記</button>
                <button type="button" class="tp-link-btn" data-tp-jump-topic="${safeEsc(c.filterTopic)}" data-tp-jump-paper="2">📚 歷屆卷二題</button>
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <section class="tp-card">
        <div class="tp-card-head">
          <h2>📋 2027 級備考三級優先級行動清單（供規劃模擬考與溫習週）</h2>
          <button type="button" class="tp-btn-sm noprint" data-action="print">🖨️ 列印本頁</button>
        </div>
        <div class="tp-grid-3">
          <div class="tp-subcard">
            <div class="tp-subcard-title"><span class="tp-badge tp-badge-high">S 級必備</span> 最高訊號突破口</div>
            <ul class="tp-list">
              <li><strong>日本（卷一＋卷二）：</strong>空窗卷一 3 年，必溫戰後經濟奇蹟、美軍佔領與 1930s 軍國轉折。</li>
              <li><strong>歐洲經濟統合（卷二 Q6）：</strong>獨立論述題空窗 4 年，必溫煤鋼→歐共體→馬城條約與統合阻力。</li>
              <li><strong>一戰成因／1930s 綏靖（兩戰）：</strong>卷一防 1930s 漫畫＋年表，卷二防一戰成因相對重要性。</li>
              <li><strong>冷戰起源與危機（卷一＋卷二）：</strong>單數年高頻，熟練 1945–53 冷戰責任與 1960s 危機。</li>
            </ul>
          </div>
          <div class="tp-subcard">
            <div class="tp-subcard-title"><span class="tp-badge tp-badge-med">A 級重點</span> 技巧與新題型特訓</div>
            <ul class="tp-list">
              <li><strong>年表＋地圖快速歸納：</strong>近 5 屆卷一 50% 必考，訓練「分期→趨勢→引用年份證據」。</li>
              <li><strong>中段 <code class="tp-code">(i)+(ii)</code> 個人所知題：</strong>針對 2025–26 新模式，操練 3 分史實補充與「用處與局限」。</li>
              <li><strong>香港戰後政制與民生／中國南京十年與改革開放：</strong>避開 2025–26 重複切角，補齊政社面向。</li>
              <li><strong>南非種族隔離（卷二 Q6）：</strong>7 年未設獨立題，備妥「內因 vs 國際制裁／曼德拉」框架。</li>
            </ul>
          </div>
          <div class="tp-subcard">
            <div class="tp-subcard-title"><span class="tp-badge tp-badge-ok">B 級防冷門</span> 守穩底線與拔尖</div>
            <ul class="tp-list">
              <li><strong>社會文化國際協作（卷一）：</strong>空窗 4 年，熟記聯合國環保、人口資源、醫療與科技實例。</li>
              <li><strong>卷二「轉捩點」與「比較異同」：</strong>2026 Q4 重現分水嶺題型，練習 15–20 年前後對比結構。</li>
              <li><strong>2 小時 4 題節奏管理：</strong>嚴格訓練每大題 28 分鐘完成（3/4 分題各 5 分鐘，8 分題 15 分鐘）。</li>
            </ul>
          </div>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // TAB 5: FULL SEARCHABLE & FILTERABLE PAST PAPER DATABASE (165 ITEMS)
  // =========================================================================
  function getFilteredBank() {
    let list = [];
    if (state.fPaper === 'all' || state.fPaper === '1') list.push(...ALL_P1);
    if (state.fPaper === 'all' || state.fPaper === '2') list.push(...ALL_P2);
    list.sort((a, b) => b.year - a.year || a.paper - b.paper || a.q - b.q);

    return list.filter(item => {
      if (state.fYear !== 'all' && String(item.year) !== state.fYear) return false;
      if (state.fTopic !== 'all' && !item.topics.includes(state.fTopic)) return false;
      if (state.fSource !== 'all') {
        if (item.paper !== 1 || !item.sourceTypes.includes(state.fSource)) return false;
      }
      if (state.fQtype !== 'all') {
        if (item.paper === 1) {
          if (!item.parts.some(p => !p.cancelled && p.qtypes.includes(state.fQtype))) return false;
        } else {
          if (!item.qtypes.includes(state.fQtype)) return false;
        }
      }
      if (state.fQuery.trim()) {
        const kw = state.fQuery.trim().toLowerCase();
        const blob = item.paper === 1
          ? `${item.year} ${item.theme} ${item.primaryTopic} ${item.subtopic} ${item.period} ${item.sourceTypes.join(' ')} ${item.parts.map(p => p.prompt + ' ' + p.qtypes.join(' ')).join(' ')}`
          : `${item.year} ${item.prompt} ${item.primaryTopic} ${item.subtopic} ${item.period} ${item.qtypes.join(' ')}`;
        if (!blob.toLowerCase().includes(kw)) return false;
      }
      return true;
    });
  }

  function renderQuestionCard(item) {
    const matchedRecs = findSiteBankRecords(item);
    const studyId = TOPIC_STUDY[item.primaryTopic] || '';

    const actionsHtml = (matchedRecs.length || studyId) ? `
      <div class="tp-qcard-actions noprint">
        ${item.paper === 2
          ? matchedRecs.slice(0, 1).map(r => `<button type="button" class="tp-open-essay-btn" data-open="${safeEsc(r.id)}">📖 開啟考場範文與拆題 →</button>`).join('')
          : matchedRecs.slice(0, 4).map(r => `<button type="button" class="tp-open-essay-btn" data-open="${safeEsc(r.id)}">📖 Q${safeEsc(r.q)} 拆題與範文</button>`).join('')
        }
        ${studyId ? `<button type="button" class="tp-link-btn" data-tp-go-study="${studyId}">📘 ${safeEsc(TOPIC_LABEL[item.primaryTopic] || item.primaryTopic)}筆記</button>` : ''}
      </div>` : '';

    if (item.paper === 1) {
      return `
        <article class="tp-qcard">
          <div class="tp-qcard-top">
            <div class="tp-tag-row">
              <span class="tp-badge tp-badge-info sq mono">${item.year} 卷一 Q${item.q}</span>
              <span class="tp-badge tp-badge-ok sq">${safeEsc(TOPIC_LABEL[item.primaryTopic] || item.primaryTopic)}</span>
              <span class="tp-badge tp-badge-soft sq">${safeEsc(item.period)}</span>
              <span class="tp-badge tp-badge-soft sq mono">${item.totalMarks} 分</span>
            </div>
            <div class="tp-tag-row">
              ${item.sourceTypes.map(s => `<span class="tp-badge tp-badge-med sq">${safeEsc(s)}</span>`).join('')}
            </div>
          </div>
          <div class="tp-qcard-theme">${safeEsc(item.theme)} <small>｜${safeEsc(item.subtopic)}</small></div>
          <div class="tp-parts">
            ${item.parts.map(p => `
              <div class="tp-part-row">
                <div class="tp-part-text">
                  <strong class="tp-mono">(${safeEsc(p.part)})</strong>
                  ${p.cancelled ? '<span class="tp-badge tp-badge-high sq" style="margin:0 4px">考評局取消</span>' : ''}
                  <span>${safeEsc(p.prompt)}</span>
                  <span class="tp-mono tp-small-muted"> [${p.marks}分]</span>
                </div>
                <div class="tp-tag-row">
                  ${p.usesOwnKnowledge ? '<span class="tp-badge tp-badge-high sq">個人所知</span>' : ''}
                  ${(p.qtypes || []).map(qt => `<span class="tp-badge tp-badge-soft sq">${safeEsc(qt)}</span>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
          ${actionsHtml}
        </article>`;
    }

    return `
      <article class="tp-qcard">
        <div class="tp-qcard-top">
          <div class="tp-tag-row">
            <span class="tp-badge tp-badge-med sq mono">${item.year} 卷二 Q${item.q}</span>
            <span class="tp-badge tp-badge-ok sq">${safeEsc(TOPIC_LABEL[item.primaryTopic] || item.primaryTopic)}</span>
            ${item.isCrossTopic ? '<span class="tp-badge tp-badge-high sq">跨課題</span>' : ''}
            <span class="tp-badge tp-badge-soft sq">${safeEsc(item.period)}</span>
            <span class="tp-badge tp-badge-soft sq mono">${item.marks} 分</span>
          </div>
          <div class="tp-tag-row">
            ${item.qtypes.map(qt => `<span class="tp-badge tp-badge-info sq">${safeEsc(qt)}</span>`).join('')}
          </div>
        </div>
        <p class="tp-qcard-prompt">${safeEsc(item.prompt)}</p>
        <div class="tp-small-muted">細分專題：${safeEsc(item.subtopic)}${item.topics.length > 1 ? ` ｜兼涉課題：${item.topics.map(t => TOPIC_LABEL[t] || t).join('、')}` : ''}</div>
        ${actionsHtml}
      </article>`;
  }

  function renderBankTab() {
    const hits = getFilteredBank();
    const qtypeOpts = state.fPaper === '1' ? P1_QTYPES
                    : state.fPaper === '2' ? P2_QTYPES
                    : [...new Set([...P1_QTYPES, ...P2_QTYPES])];

    return `
      <section class="tp-card">
        <div class="tp-filter-grid">
          <label>卷別
            <select id="tpSelPaper">
              <option value="all" ${state.fPaper === 'all' ? 'selected' : ''}>全部（卷一＋卷二）</option>
              <option value="1" ${state.fPaper === '1' ? 'selected' : ''}>卷一資料題（60）</option>
              <option value="2" ${state.fPaper === '2' ? 'selected' : ''}>卷二論述題（105）</option>
            </select>
          </label>
          <label>課程課題
            <select id="tpSelTopic">
              <option value="all">全部 7 大課題</option>
              ${TOPICS.map(t => `<option value="${t.id}" ${state.fTopic === t.id ? 'selected' : ''}>${t.part}・${safeEsc(t.label)}</option>`).join('')}
            </select>
          </label>
          <label>題型分類
            <select id="tpSelQtype">
              <option value="all">全部題型</option>
              ${qtypeOpts.map(qt => `<option value="${safeEsc(qt)}" ${state.fQtype === qt ? 'selected' : ''}>${safeEsc(qt)}</option>`).join('')}
            </select>
          </label>
          <label>史料類型（卷一）
            <select id="tpSelSource">
              <option value="all">全部史料</option>
              ${SRC_TYPES.map(s => `<option value="${safeEsc(s)}" ${state.fSource === s ? 'selected' : ''}>${safeEsc(s)}</option>`).join('')}
            </select>
          </label>
          <label>年份
            <select id="tpSelYear">
              <option value="all">全部 15 屆</option>
              ${YEARS_DATA.slice().reverse().map(y => `<option value="${y.year}" ${state.fYear === String(y.year) ? 'selected' : ''}>${y.year} 年</option>`).join('')}
            </select>
          </label>
          <label>關鍵字搜尋
            <input id="tpInpQuery" type="search" value="${safeEsc(state.fQuery)}" placeholder="如：漫畫、改革開放、國聯…">
          </label>
        </div>
        <div class="tp-filter-bar">
          <span style="font-size:13px;font-weight:700">符合條件：<span id="tpBankCount" class="tp-mono" style="color:#167466">${hits.length}</span> / ${ALL_P1.length + ALL_P2.length} 題</span>
          <div class="tp-pill-group">
            <button type="button" class="tp-btn-sm" data-tp-reset="1">重設篩選</button>
            <button type="button" class="tp-btn-sm primary" data-tp-csv="1">📥 匯出目前結果 CSV</button>
          </div>
        </div>
      </section>

      <section class="tp-qlist" id="tpBankResults">
        ${hits.length ? hits.map(renderQuestionCard).join('') : '<div class="empty">沒有符合篩選條件的試題，請放寬課題、題型或關鍵字。</div>'}
      </section>
    `;
  }

  function exportFilteredCsv() {
    const hits = getFilteredBank();
    const escCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [['年份', '卷別', '題號', '總分', '主要課題', '細分專題', '年代', '史料類型', '題型', '題目內容'].map(escCsv).join(',')];
    for (const it of hits) {
      if (it.paper === 1) {
        const allQt = [...new Set(it.parts.filter(p => !p.cancelled).flatMap(p => p.qtypes))].join('；');
        const promptTxt = `[${it.theme}] ` + it.parts.map(p => `(${p.part})[${p.marks}分] ${p.prompt}`).join(' | ');
        lines.push([it.year, '卷一', `Q${it.q}`, it.totalMarks, TOPIC_LABEL[it.primaryTopic], it.subtopic, it.period, it.sourceTypes.join('；'), allQt, promptTxt].map(escCsv).join(','));
      } else {
        lines.push([it.year, '卷二', `Q${it.q}`, it.marks, TOPIC_LABEL[it.primaryTopic], it.subtopic, it.period, '論述題', it.qtypes.join('；'), it.prompt].map(escCsv).join(','));
      }
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HKDSE_History_PastPapers_${hits.length}Q.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (typeof toast === 'function') toast(`已匯出 ${hits.length} 題歷屆試題 CSV 檔案。`);
  }

  // =========================================================================
  // TAB 6: 2027 EMPIRICAL MOCK EXAM BANK (16 P1 + 28 P2 = 44 QUESTIONS)
  // =========================================================================
  function getFilteredMocks() {
    const data = window.HL_MOCKS_2027 || { p1Mocks: [], p2Mocks: [] };
    const kw = state.mQuery.trim().toLowerCase();
    const out = [];

    if (state.mPaper === 'all' || state.mPaper === '1') {
      for (const m of (data.p1Mocks || [])) {
        if (state.mSlot !== 'all' && m.slot !== state.mSlot) continue;
        if (state.mType !== 'all') continue;
        if (kw) {
          const blob = `${m.id} ${m.slotName} ${m.theme} ${m.topic} ${m.period} ${m.sources.map(s => s.label + ' ' + s.type + ' ' + s.desc).join(' ')} ${m.parts.map(p => p.q + ' ' + p.types.join(' ')).join(' ')}`.toLowerCase();
          if (!blob.includes(kw)) continue;
        }
        out.push({ kind: 1, item: m });
      }
    }

    if (state.mPaper === 'all' || state.mPaper === '2') {
      for (const m of (data.p2Mocks || [])) {
        if (state.mSlot !== 'all' && m.slot !== state.mSlot) continue;
        if (state.mType !== 'all' && m.primary !== state.mType && !(m.secondary || []).includes(state.mType)) continue;
        if (kw) {
          const blob = `${m.id} ${m.slot} ${m.topic} ${m.period} ${m.primary} ${(m.secondary || []).join(' ')} ${m.prompt} ${m.rationale}`.toLowerCase();
          if (!blob.includes(kw)) continue;
        }
        out.push({ kind: 2, item: m });
      }
    }
    return out;
  }

  function renderMockCardHtml(entry) {
    const m = entry.item;
    const openAttr = state.mPrintWithGuide ? ' open' : '';
    if (entry.kind === 1) {
      return `
        <article class="tp-qcard tp-mock-card">
          <div class="tp-qcard-top">
            <div class="tp-tag-row">
              <span class="tp-badge tp-badge-info sq mono">${safeEsc(m.id)}</span>
              <span class="tp-badge tp-badge-med sq">${safeEsc(m.slotName)}</span>
              <span class="tp-badge tp-badge-ok sq">${safeEsc(m.topic)}</span>
              <span class="tp-badge tp-badge-soft sq">${safeEsc(m.period)}</span>
              <span class="tp-badge tp-badge-soft sq mono">滿分 ${m.marks} 分</span>
            </div>
          </div>
          <div class="tp-qcard-theme">${safeEsc(m.theme)}</div>
          <div class="tp-mock-srcgrid">
            ${m.sources.map(s => `
              <div class="tp-mock-srcbox">
                <div class="tp-mock-srchead">
                  <strong>${safeEsc(s.label)}</strong>
                  <span class="tp-badge tp-badge-med sq">${safeEsc(s.type)}</span>
                </div>
                <p>${safeEsc(s.desc)}</p>
              </div>
            `).join('')}
          </div>
          <div class="tp-parts">
            ${m.parts.map(pt => `
              <div class="tp-part-row">
                <div class="tp-part-text">
                  <strong class="tp-mono">(${safeEsc(pt.p)})</strong>
                  <span>${safeEsc(pt.q)}</span>
                  <span class="tp-mono tp-small-muted"> [${pt.m}分]</span>
                </div>
                <div class="tp-tag-row">
                  ${pt.ok ? '<span class="tp-badge tp-badge-high sq">個人所知</span>' : ''}
                  ${(pt.types || []).map(t => `<span class="tp-badge tp-badge-soft sq">${safeEsc(t)}</span>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
          <details class="tp-mock-guide"${openAttr}>
            <summary>展開：2027 擬題依據與評卷指引（預設隱藏，供練習後核對）</summary>
            <div class="tp-mock-gbody">${m.guide}</div>
          </details>
        </article>`;
    }

    const isDual = m.primary === '雙主項／雙重任務';
    return `
      <article class="tp-qcard tp-mock-card">
        <div class="tp-qcard-top">
          <div class="tp-tag-row">
            <span class="tp-badge tp-badge-med sq mono">${safeEsc(m.id)}</span>
            <span class="tp-badge tp-badge-ok sq">${safeEsc(m.slot)} · ${safeEsc(m.topic)}</span>
            <span class="tp-badge tp-badge-soft sq">${safeEsc(m.period)}</span>
            <span class="tp-badge tp-badge-soft sq mono">25 分</span>
          </div>
          <div class="tp-tag-row">
            <span class="tp-badge ${isDual ? 'tp-badge-high' : 'tp-badge-info'} sq">主框架：${safeEsc(m.primary)}</span>
            ${(m.secondary || []).map(s => `<span class="tp-badge tp-badge-soft sq">副：${safeEsc(s)}</span>`).join('')}
          </div>
        </div>
        <p class="tp-qcard-prompt" style="white-space:pre-line">${safeEsc(m.prompt)}</p>
        <div class="tp-small-muted"><strong>2027 命題依據：</strong>${safeEsc(m.rationale)}</div>
        <details class="tp-mock-guide"${openAttr}>
          <summary>展開：審題架構與高分論證藍圖（預設隱藏，供練習後核對）</summary>
          <div class="tp-mock-gbody">${safeEsc(m.blueprint)}</div>
        </details>
        ${isDual ? `<div class="tp-qcard-actions noprint"><button type="button" class="tp-link-btn" data-guide="guide-2-710">📘 查閱「雙主項／雙重任務」答題技巧專章 →</button></div>` : ''}
      </article>`;
  }

  function renderMocksTab() {
    const data = window.HL_MOCKS_2027 || { p1Slots: [], p1Mocks: [], p2Slots: [], p2Mocks: [] };
    const p1Count = (data.p1Mocks || []).length;
    const p2Count = (data.p2Mocks || []).length;
    const totalMocks = p1Count + p2Count;
    const hits = getFilteredMocks();

    const p1SlotBtns = (data.p1Slots || []).filter(s => s.id !== 'all');
    const p2SlotBtns = (data.p2Slots || []).filter(s => s.id !== 'all');
    const slotBtns = state.mPaper === '1'
      ? p1SlotBtns
      : state.mPaper === '2'
        ? p2SlotBtns
        : [...p1SlotBtns, ...p2SlotBtns];

    const p2TypePills = ['all', '雙主項／雙重任務', '相對重要性／主因', '評估成效／作用', '轉捩點', '比較異同', '追溯並解釋', '多於／而非', '轉變與延續', '在甚麼程度上'];

    return `
      <div class="tp-alert-warn noprint">
        <strong>📝 2027 仿真模擬試題庫使用提示（共 ${totalMocks} 題）：</strong>嚴格依據 2027 趨勢推算為全部 11 個題位各擬定 <strong>4 道仿真題</strong>（卷一 4 題位 × 4 ＝ ${p1Count} 大題；卷二 7 題位 × 4 ＝ ${p2Count} 題，含 <strong>8 道全新「雙主項／雙重任務」模擬題</strong>）。評卷與審題指引預設收摺，方便學生先自測、老師可一鍵切換列印「純試題學生卷」或「教師評卷版」。
      </div>

      <section class="tp-card noprint">
        <div class="tp-controls-row" style="margin-bottom:10px">
          <div class="tp-pill-group">
            <span class="tp-pill-label">卷別篩選：</span>
            <button type="button" class="tp-pill ${state.mPaper === 'all' ? 'active' : ''}" data-tp-mpaper="all">全部題位（${totalMocks} 題）</button>
            <button type="button" class="tp-pill ${state.mPaper === '1' ? 'active' : ''}" data-tp-mpaper="1">卷一資料題（${p1Count} 大題 · 15 分）</button>
            <button type="button" class="tp-pill ${state.mPaper === '2' ? 'active' : ''}" data-tp-mpaper="2">卷二論述題（${p2Count} 題 · 25 分）</button>
          </div>
          <div class="tp-pill-group">
            <button type="button" class="tp-link-btn" data-guide="guide-2-710">📘 雙主項答題指引</button>
            <button type="button" class="tp-btn-sm" data-tp-mprint="student">🖨️ 列印純試題卷（學生版）</button>
            <button type="button" class="tp-btn-sm primary" data-tp-mprint="teacher">🖨️ 列印連評卷指引（教師版）</button>
          </div>
        </div>

        <div class="tp-pill-group" style="margin-bottom:10px">
          <span class="tp-pill-label">按 2027 題位：</span>
          <button type="button" class="tp-pill ${state.mSlot === 'all' ? 'active' : ''}" data-tp-mslot="all">全部題位</button>
          ${slotBtns.map(s => `<button type="button" class="tp-pill ${state.mSlot === s.id ? 'active' : ''}" data-tp-mslot="${safeEsc(s.id)}">${safeEsc(s.label)}</button>`).join('')}
        </div>

        ${state.mPaper !== '1' ? `
          <div class="tp-pill-group" style="margin-bottom:10px">
            <span class="tp-pill-label">卷二標準題型：</span>
            ${p2TypePills.map(t => `
              <button type="button" class="tp-pill ${state.mType === t ? 'active' : ''}" data-tp-mtype="${safeEsc(t)}">${t === 'all' ? '全部題型' : t === '雙主項／雙重任務' ? '⭐ 雙主項／雙重任務（8）' : safeEsc(t)}</button>
            `).join('')}
          </div>
        ` : ''}

        <div class="tp-filter-bar" style="padding-top:10px;border-top:1px dashed #d8e4df">
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;flex:1;min-width:220px">
            <input id="tpMockQuery" type="search" value="${safeEsc(state.mQuery)}" placeholder="搜尋模擬題關鍵字（如：漫畫、麥理浩、歐盟、南非、雙主項…）" style="flex:1;min-width:200px;padding:7px 11px;border:1px solid #c9d7d2;border-radius:9px;font-size:13px">
            <span style="font-size:13px;font-weight:700">符合條件：<span id="tpMockCount" class="tp-mono" style="color:#167466">${hits.length}</span> / ${totalMocks} 題</span>
          </div>
          <button type="button" class="tp-btn-sm" data-tp-mreset="1">重設篩選</button>
        </div>
      </section>

      <section class="tp-qlist ${state.mPrintWithGuide ? 'tp-print-guides' : 'tp-print-clean'}" id="tpMockResults">
        ${hits.length ? hits.map(renderMockCardHtml).join('') : '<div class="empty">目前篩選條件下沒有符合的 2027 模擬題，請重設條件。</div>'}
      </section>
    `;
  }

  // =========================================================================
  // MASTER PAGE TEMPLATE
  // =========================================================================
  function renderTrendsPage() {
    const totalCount = ALL_P1.length + ALL_P2.length;
    const mockData = window.HL_MOCKS_2027 || { p1Mocks: [], p2Mocks: [] };
    const totalMocks = (mockData.p1Mocks || []).length + (mockData.p2Mocks || []).length;
    let bodyHtml = '';
    if (state.tab === 'overview') bodyHtml = renderOverview();
    else if (state.tab === 'topics') bodyHtml = renderTopicsTab();
    else if (state.tab === 'qtypes') bodyHtml = renderQtypesTab();
    else if (state.tab === 'forecast') bodyHtml = renderForecastTab();
    else if (state.tab === 'mocks') bodyHtml = renderMocksTab();
    else bodyHtml = renderBankTab();

    return `
      <div class="tp-wrap">
        <header class="tp-hero">
          <div class="tp-hero-top">
            <div>
              <div class="tp-hero-badges">
                <span class="tp-hbadge gold">已逐頁核對 2012–2026 官方原卷</span>
                <span class="tp-hbadge">卷一 10 類 ＋ 卷二 10 類（含雙主項）</span>
                <span class="tp-hbadge">內附 2027 模擬題庫 ${totalMocks} 題</span>
              </div>
              <h1>HKDSE 歷史科歷屆命題趨勢與 2027 推算</h1>
              <p>嚴格依據 2012–2026 全部 15 屆官方試卷、《歷史科答題技巧筆記》及《課程及評估指引》分類整理，支援課題熱力表、22 項細分專題空窗雷達、題型／史料交叉檢索、2027 級備考推算與 44 道仿真模擬題庫。</p>
            </div>
            <div class="tp-hero-stats">
              <div class="tp-hstat"><b>${YEARS_DATA.length} 屆</b><small>2012–2026</small></div>
              <div class="tp-hstat"><b>${ALL_P1.length}</b><small>卷一大題</small></div>
              <div class="tp-hstat"><b>${ALL_P2.length}</b><small>卷二論述</small></div>
              <div class="tp-hstat"><b>${totalMocks}</b><small>2027模擬題</small></div>
            </div>
          </div>
          <nav class="tp-tabs noprint" role="tablist" aria-label="趨勢分析分頁">
            <button type="button" class="tp-tab-btn ${state.tab === 'overview' ? 'active' : ''}" data-tp-tab="overview">📊 總覽與考制演變</button>
            <button type="button" class="tp-tab-btn ${state.tab === 'topics' ? 'active' : ''}" data-tp-tab="topics">🔥 歷年課題趨勢表</button>
            <button type="button" class="tp-tab-btn ${state.tab === 'qtypes' ? 'active' : ''}" data-tp-tab="qtypes">🧩 題型與史料分析</button>
            <button type="button" class="tp-tab-btn ${state.tab === 'forecast' ? 'active' : ''}" data-tp-tab="forecast">🎯 2027 趨勢推算</button>
            <button type="button" class="tp-tab-btn ${state.tab === 'mocks' ? 'active' : ''}" data-tp-tab="mocks">📝 2027 模擬題庫 (${totalMocks})</button>
            <button type="button" class="tp-tab-btn ${state.tab === 'bank' ? 'active' : ''}" data-tp-tab="bank">📚 官方原卷總庫 (${totalCount})</button>
          </nav>
        </header>

        ${bodyHtml}

        <div class="tp-footnote">
          資料口徑：15 屆（2012–2026）共 60 道卷一資料題（181 道有效分題，註明 2020 卷一 Q2(c) 獲考評局取消不計）及 105 道卷二論述題（含 19 道「雙主項／雙重任務」題）；另附 2027 仿真模擬題 44 題供教學與溫習操練。
        </div>
      </div>
    `;
  }

  // =========================================================================
  // HOOK INTO GLOBAL render() & DELEGATED EVENTS
  // =========================================================================
  if (typeof render === 'function') {
    const prevRender = render;
    render = function () {
      if (typeof view === 'string' && view === 'trends') {
        document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === 'trends'));
        const appEl = document.getElementById('app');
        if (appEl) appEl.innerHTML = renderTrendsPage();
      } else {
        prevRender();
      }
    };
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    const d = btn.dataset;
    if (!d) return;

    if (d.tpTab) {
      state.tab = d.tpTab;
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpOpenMockPaper || d.tpOpenMockSlot) {
      state.tab = 'mocks';
      state.mPaper = d.tpOpenMockPaper || 'all';
      state.mSlot = d.tpOpenMockSlot || 'all';
      state.mType = 'all';
      state.mQuery = '';
      if (typeof render === 'function') render();
      if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (d.tpMpaper) {
      state.mPaper = d.tpMpaper;
      state.mSlot = 'all';
      if (state.mPaper === '1') state.mType = 'all';
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpMslot) {
      state.mSlot = d.tpMslot;
      if (['A', 'B', 'C', 'D'].includes(state.mSlot)) {
        state.mPaper = '1';
        state.mType = 'all';
      } else if (/^Q[1-7]$/.test(state.mSlot)) {
        state.mPaper = '2';
      }
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpMtype) {
      state.mType = d.tpMtype;
      if (state.mType !== 'all') state.mPaper = '2';
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpMreset) {
      state.mPaper = 'all';
      state.mSlot = 'all';
      state.mType = 'all';
      state.mQuery = '';
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpMprint) {
      state.mPrintWithGuide = d.tpMprint === 'teacher';
      if (typeof render === 'function') render();
      setTimeout(() => {
        if (typeof window.print === 'function') window.print();
      }, 80);
      return;
    }
    if (d.tpPaper) {
      state.tPaper = d.tpPaper;
      state.drillCell = null;
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpRange) {
      state.tRange = d.tpRange;
      state.drillCell = null;
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpDrillYear && d.tpDrillTopic) {
      state.drillCell = { year: Number(d.tpDrillYear), topic: d.tpDrillTopic };
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpClearDrill) {
      state.drillCell = null;
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpQtpaper) {
      state.qtPaper = d.tpQtpaper;
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpJumpQtype) {
      state.tab = 'bank';
      state.fPaper = d.tpJumpPaper || 'all';
      state.fQtype = d.tpJumpQtype;
      state.fTopic = 'all';
      state.fSource = 'all';
      state.fYear = 'all';
      state.fQuery = '';
      if (typeof render === 'function') render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (d.tpJumpTopic) {
      state.tab = 'bank';
      state.fPaper = d.tpJumpPaper || 'all';
      state.fTopic = d.tpJumpTopic;
      state.fQtype = 'all';
      state.fSource = 'all';
      state.fYear = 'all';
      state.fQuery = '';
      if (typeof render === 'function') render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (d.tpGoStudy) {
      if (typeof studyTopicId !== 'undefined') {
        studyTopicId = d.tpGoStudy;
        if (typeof studySectionId !== 'undefined') studySectionId = '';
      }
      if (typeof go === 'function') go('study');
      return;
    }
    if (d.tpReset) {
      state.fPaper = 'all';
      state.fTopic = 'all';
      state.fQtype = 'all';
      state.fSource = 'all';
      state.fYear = 'all';
      state.fQuery = '';
      if (typeof render === 'function') render();
      return;
    }
    if (d.tpCsv) {
      exportFilteredCsv();
      return;
    }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'tpChkIncludeSec') {
      state.tIncludeSec = !!t.checked;
      if (typeof render === 'function') render();
      return;
    }
    if (t.id === 'tpSelPaper') {
      state.fPaper = t.value;
      state.fQtype = 'all';
      if (state.fPaper === '2') state.fSource = 'all';
      if (typeof render === 'function') render();
      return;
    }
    if (t.id === 'tpSelTopic') { state.fTopic = t.value; if (typeof render === 'function') render(); return; }
    if (t.id === 'tpSelQtype') { state.fQtype = t.value; if (typeof render === 'function') render(); return; }
    if (t.id === 'tpSelSource') {
      state.fSource = t.value;
      if (state.fSource !== 'all') state.fPaper = '1';
      if (typeof render === 'function') render();
      return;
    }
    if (t.id === 'tpSelYear') { state.fYear = t.value; if (typeof render === 'function') render(); return; }
  });

  document.addEventListener('input', e => {
    const t = e.target;
    if (!t) return;
    if (t.id === 'tpInpQuery') {
      state.fQuery = t.value;
      const box = document.getElementById('tpBankResults');
      const hits = getFilteredBank();
      if (box) {
        box.innerHTML = hits.length
          ? hits.map(renderQuestionCard).join('')
          : '<div class="empty">沒有符合篩選條件的試題，請放寬課題、題型或關鍵字。</div>';
      }
      const cnt = document.getElementById('tpBankCount');
      if (cnt) cnt.textContent = String(hits.length);
      return;
    }
    if (t.id === 'tpMockQuery') {
      state.mQuery = t.value;
      const box = document.getElementById('tpMockResults');
      const hits = getFilteredMocks();
      if (box) {
        box.innerHTML = hits.length
          ? hits.map(renderMockCardHtml).join('')
          : '<div class="empty">目前篩選條件下沒有符合的 2027 模擬題，請重設條件。</div>';
      }
      const cnt = document.getElementById('tpMockCount');
      if (cnt) cnt.textContent = String(hits.length);
    }
  });

  // Public API for cross-module navigation (Dashboard, Ctrl+K Search, etc.)
  window.HLTrends = {
    open: function (tab) {
      if (tab) state.tab = tab;
      if (typeof go === 'function') {
        go('trends');
      } else {
        if (typeof view !== 'undefined') view = 'trends';
        if (typeof render === 'function') render();
      }
    },
    openForecast: function () {
      this.open('forecast');
    },
    openMocks: function (paper, slot) {
      state.mPaper = paper || 'all';
      state.mSlot = slot || 'all';
      state.mType = 'all';
      state.mQuery = '';
      this.open('mocks');
    },
    openTopic: function (topicId, paper) {
      state.tab = 'bank';
      state.fTopic = topicId || 'all';
      state.fPaper = paper || 'all';
      state.fQtype = 'all';
      state.fSource = 'all';
      state.fYear = 'all';
      state.fQuery = '';
      this.open('bank');
    },
    getData: function () {
      return YEARS_DATA;
    }
  };
})();
