/* 歷史研習室 — 考場實戰精簡版範文與雙版本切換模組 */
(function () {
  'use strict';

  let apMode = 'exam'; // 'exam' (預設考場精簡版) | 'full' (詳盡參考版)
  let apOptIdx = 0;
  let apExamColour = false;
  let apP1Split = true;
  let lastSelectedId = '';

  function safeEsc(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function cjkCount(str) {
    return String(str || '').replace(/\s+/g, '').length;
  }

  function getExamTarget(r) {
    if (r.paper === 2) {
      return { min: 800, max: 1000, mins: 45, label: '公開試卷二 45 分鐘手寫上限（800–1,000 字）' };
    }
    const m = parseInt(String(r.marks), 10) || 4;
    if (m >= 7 || /\(c\)|\(d\)/.test(String(r.q))) {
      return { min: 380, max: 540, mins: 18, label: '卷一長題約 15–20 分鐘上限（380–540 字）' };
    }
    if (m >= 5) {
      return { min: 240, max: 380, mins: 12, label: '卷一中題約 10–13 分鐘上限（240–380 字）' };
    }
    if (m >= 3) {
      return { min: 130, max: 280, mins: 8, label: '卷一短題約 6–9 分鐘上限（130–280 字）' };
    }
    return { min: 60, max: 160, mins: 5, label: '卷一極短題約 3–5 分鐘上限（60–160 字）' };
  }

  function estimateHandwriteMins(chars, paper) {
    // HKDSE handwritten speed + brief planning: ~23-26 chars/min
    const low = Math.max(2, Math.round(chars / 25) + (paper === 2 ? 4 : 1));
    const high = Math.max(low + 2, Math.round(chars / 21) + (paper === 2 ? 5 : 2));
    return `${low}–${high} 分鐘`;
  }

  function stepBadgeClass(lbl) {
    if (/駁論|反方|局限|延續|另一面|驗證元素 B/.test(lbl || '')) return 'warn';
    if (/結論|小結|個人所知/.test(lbl || '')) return 'ok';
    return '';
  }

  // 1) Fix splitParts globally so marking-scheme tips (立場一/二) never leak into Model Answer tab
  if (typeof splitParts === 'function') {
    const strongHeaderRe = /^(?:\d[.、]\s*)?(?:【)?(?:Level\s*5|5\s*範文|星級範文|[AＡ]\s*級|教學示範|範文示範|示範答案|滿分|完整.*範文)/i;
    splitParts = function (r) {
      const hasStrong = (r.parts || []).some(p => strongHeaderRe.test(p.replace(/^[^\p{L}\p{N}【\[]+/u, '')));
      let a = [], b = [], mode = 'a';
      for (const p of (r.parts || [])) {
        const head = p.replace(/^[^\p{L}\p{N}【\[]+/u, '');
        if (strongHeaderRe.test(head)) mode = 'b';
        else if (!hasStrong && /^(?:立場[一二]|示範[一二])/.test(head)) mode = 'b';
        if (/^(?:【)?(?:評卷參考|題型分類|答題技巧|常犯錯誤)/.test(head)) mode = 'a';
        (mode === 'a' ? a : b).push(p);
      }
      if (!b.length && (r.parts || []).some(p => /^\[/.test(p))) {
        b = r.parts.filter(p => /^\[/.test(p));
        a = r.parts.filter(p => !/^\[/.test(p));
      }
      if (r.parts && r.parts.length === 1 && !b.length) {
        b = r.parts;
        a = [];
      }
      return { a, b };
    };
  }

  function renderHeaderBar(r, examChars, fullChars) {
    const tgt = getExamTarget(r);
    const activeChars = apMode === 'exam' ? examChars : fullChars;
    const estMins = estimateHandwriteMins(activeChars, r.paper);
    const withinLimit = activeChars <= tgt.max + 40;
    const pq = r.primaryType || (r.types && r.types[0]) || '';

    return `<div class="ap-header-bar noprint">
      <div class="ap-mode-switch" role="group" aria-label="範文版本切換">
        <button class="ap-mode-btn ${apMode === 'exam' ? 'active' : ''}" data-ap-mode="exam">考場精簡版（預設）</button>
        <button class="ap-mode-btn ${apMode === 'full' ? 'active' : ''}" data-ap-mode="full">詳盡參考版（${fullChars} 字）</button>
      </div>
      <div class="ap-meter-pills">
        ${pq ? `<span class="ap-pill ok">套用框架：${safeEsc(pq)}</span>` : ''}
        <span class="ap-pill">本篇字數：${activeChars} 字</span>
        <span class="ap-pill">估計手寫：約 ${estMins}</span>
        ${apMode === 'exam'
          ? `<span class="ap-pill ${withinLimit ? 'ok' : 'warn'}">${withinLimit ? '✓ 符合考場時間上限' : '略偏長，可酌量精簡'}</span>`
          : `<span class="ap-pill warn">資料詳盡版（僅供補充查閱）</span>`
        }
      </div>
    </div>`;
  }

  function renderExamView(r, fullChars) {
    const em = r.examModel;
    if (!em || !Array.isArray(em.options) || !em.options.length) return '';

    if (lastSelectedId !== r.id) {
      lastSelectedId = r.id;
      apOptIdx = 0;
    }
    if (apOptIdx >= em.options.length) apOptIdx = 0;

    const cur = em.options[apOptIdx];
    const paras = cur.paragraphs || [];
    const skel = cur.skeleton || [];
    const stepLabels = cur.stepLabels || [];
    const chars = cjkCount(paras.join(''));
    const tgt = getExamTarget(r);
    const isSingleP1 = r.paper === 1 && paras.length === 1 && window.HLBankFrameworks && typeof window.HLBankFrameworks.splitP1FourSteps === 'function';

    const optTabs = em.options.length > 1
      ? `<div class="ap-opt-tabs noprint" role="tablist" aria-label="選答題目選項">
          ${em.options.map((o, idx) => `<button class="ap-opt-btn ${idx === apOptIdx ? 'active' : ''}" data-ap-opt="${idx}" role="tab" aria-selected="${idx === apOptIdx}">${safeEsc(o.label || `選項 ${idx + 1}`)}</button>`).join('')}
        </div>`
      : '';

    const skelHtml = skel.length
      ? `<section class="ap-skeleton">
          <div class="ap-skeleton-head">
            <h4>30 秒高分骨架（與「拆題與評卷」標準框架對應）</h4>
            <span class="small muted">${safeEsc(tgt.label)}</span>
          </div>
          <ul>${skel.map(s => `<li>${safeEsc(s)}</li>`).join('')}</ul>
        </section>`
      : '';

    const renderBodyPara = (p, idx) => {
      const len = cjkCount(p);
      const stepLbl = stepLabels[idx] || '';
      const stepBadge = stepLbl
        ? `<span class="ap-step-pill ${stepBadgeClass(stepLbl)}">${safeEsc(stepLbl)}</span>`
        : '';

      if (isSingleP1 && apP1Split && !apExamColour) {
        const steps = window.HLBankFrameworks.splitP1FourSteps(p);
        return `<div class="ap-para-block">
          <div class="ap-para-meta">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px"><span>第 ${idx + 1} 段</span>${stepBadge}</div>
            <span>${len} 字</span>
          </div>
          <div class="ap-p1-steps">
            ${steps.map(st => `<div class="ap-p1-step-box"><span class="ap-step-pill ${st.cls}">${safeEsc(st.tag)}</span><p>${safeEsc(st.text)}</p></div>`).join('')}
          </div>
        </div>`;
      }

      let html = safeEsc(p);
      if (apExamColour) {
        if (r.paper === 2 && typeof colourText === 'function') {
          html = colourText(p);
        } else if (r.paper === 1 && typeof dbqSegments === 'function' && typeof dbqRoleNames !== 'undefined') {
          html = dbqSegments(p).map(s => `<span class="essay-segment dbq-${s.role}" title="${safeEsc(s.why)}">${s.role === 'plain' ? '' : `<small class="role-label">${dbqRoleNames[s.role]}</small>`}${safeEsc(s.text)}</span>`).join('');
        }
      }
      return `<div class="ap-para-block">
        <div class="ap-para-meta">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px"><span>第 ${idx + 1} 段</span>${stepBadge}</div>
          <span>${len} 字</span>
        </div>
        <p class="ap-para-text">${html}</p>
      </div>`;
    };

    return renderHeaderBar(r, chars, fullChars) + optTabs + skelHtml + `
      <article class="ap-sheet ${apExamColour ? 'ap-colour-on' : ''}">
        <div class="ap-sheet-top">
          <h4>${r.paper === 2 ? '公開試考場精簡版範文' : '公開試考場精簡版示範'}${em.options.length > 1 && cur.label ? ` · ${safeEsc(cur.label)}` : ''}</h4>
          <div class="ap-sheet-tools noprint">
            ${isSingleP1 ? `<button data-ap-p1split="1" aria-pressed="${apP1Split}">${apP1Split ? '切回連貫考場段落' : '四步拆解檢視'}</button>` : ''}
            <button data-ap-colour="1" aria-pressed="${apExamColour}">${apExamColour ? '切回純淨考場閱讀' : '顯示結構色標'}</button>
            <button data-ap-copy="1">複製考場版</button>
          </div>
        </div>
        ${paras.map(renderBodyPara).join('')}
        <div class="ap-sheet-foot">
          <span>總字數：${chars} 字（共 ${paras.length} 段） · 建議目標：${tgt.min}–${tgt.max} 字</span>
          <button class="noprint" data-ap-mode="full">展開詳盡參考版（查看額外史例與逐段提綱）→</button>
        </div>
      </article>
    `;
  }

  // 2) Wrap essayAnswer & dbqAnswer so default shows Exam Realistic Concise Version, with toggle to Full Reference Version
  if (typeof essayAnswer === 'function') {
    const origEssayAnswer = essayAnswer;
    essayAnswer = function (arr) {
      const r = (typeof R !== 'undefined' && typeof selected !== 'undefined') ? R.find(x => x.id === selected) : null;
      if (!r || !r.examModel) return origEssayAnswer(arr);
      const fullChars = cjkCount((arr || []).join(''));
      if (apMode === 'exam') return renderExamView(r, fullChars);
      const cur = r.examModel.options[Math.min(apOptIdx, r.examModel.options.length - 1)] || r.examModel.options[0];
      const examChars = cjkCount((cur.paragraphs || []).join(''));
      return renderHeaderBar(r, examChars, fullChars) + origEssayAnswer(arr);
    };
  }

  if (typeof dbqAnswer === 'function') {
    const origDbqAnswer = dbqAnswer;
    dbqAnswer = function (arr, r) {
      if (!r || !r.examModel) return origDbqAnswer(arr, r);
      const fullChars = cjkCount((arr || []).join(''));
      if (apMode === 'exam') return renderExamView(r, fullChars);
      const cur = r.examModel.options[0];
      const examChars = cjkCount((cur.paragraphs || []).join(''));
      return renderHeaderBar(r, examChars, fullChars) + origDbqAnswer(arr, r);
    };
  }

  // 3) Enhance '我的作答' tab with live target word-count progress bar & realistic 45-min Paper 2 timer
  function updateDraftMeter(r, text) {
    const box = document.getElementById('apDraftMeter');
    if (!box || !r) return;
    const tgt = getExamTarget(r);
    const n = cjkCount(text);
    const pct = Math.min(100, Math.round((n / tgt.max) * 100));
    let cls = '';
    let status = `尚欠約 ${Math.max(0, tgt.min - n)} 字到達建議下限`;
    if (n === 0) {
      status = `建議控制於 ${tgt.min}–${tgt.max} 字（約 ${tgt.mins} 分鐘內完成）`;
    } else if (n >= tgt.min && n <= tgt.max) {
      cls = 'in-range';
      status = `✓ 已進入理想考場字數區間（${tgt.min}–${tgt.max} 字）`;
    } else if (n > tgt.max) {
      cls = 'over-range';
      status = `已超出建議上限 ${n - tgt.max} 字，實戰請注意收緊篇幅與控制時間`;
    }
    box.innerHTML = `<div class="ap-draft-meter-top">
      <strong>考場字數現實檢測：${n} 字 ／ 目標 ${tgt.min}–${tgt.max} 字</strong>
      <span>${status}</span>
    </div>
    <div class="ap-draft-track"><div class="ap-draft-fill ${cls}" style="width:${pct}%"></div></div>`;
  }

  function enhanceWriteTab() {
    if (typeof view === 'undefined' || view !== 'detail' || typeof detailTab === 'undefined' || detailTab !== 'write') return;
    const r = (typeof R !== 'undefined' && typeof selected !== 'undefined') ? R.find(x => x.id === selected) : null;
    if (!r) return;

    const tgt = getExamTarget(r);
    const minsInput = document.getElementById('minutes');
    if (minsInput && !minsInput.dataset.apTouched) {
      minsInput.value = String(tgt.mins);
      minsInput.dataset.apTouched = '1';
    }

    const wc = document.getElementById('wordCount');
    if (wc && !document.getElementById('apDraftMeter')) {
      const meter = document.createElement('div');
      meter.id = 'apDraftMeter';
      meter.className = 'ap-draft-meter';
      wc.insertAdjacentElement('afterend', meter);
      const draftEl = document.getElementById('draft');
      updateDraftMeter(r, draftEl ? draftEl.value : '');
    }
  }

  if (typeof render === 'function') {
    const prevRender = render;
    render = function () {
      prevRender();
      enhanceWriteTab();
    };
  }

  // Event delegation
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;

    if (d.apMode) {
      apMode = d.apMode;
      if (typeof render === 'function') render();
      return;
    }
    if (d.apOpt !== undefined) {
      apOptIdx = Number(d.apOpt) || 0;
      if (typeof render === 'function') render();
      return;
    }
    if (d.apP1split) {
      apP1Split = !apP1Split;
      if (typeof render === 'function') render();
      return;
    }
    if (d.apColour) {
      apExamColour = !apExamColour;
      if (typeof render === 'function') render();
      return;
    }
    if (d.apCopy) {
      const r = (typeof R !== 'undefined' && typeof selected !== 'undefined') ? R.find(x => x.id === selected) : null;
      if (!r || !r.examModel) return;
      const cur = r.examModel.options[Math.min(apOptIdx, r.examModel.options.length - 1)] || r.examModel.options[0];
      const text = (cur.paragraphs || []).join('\n\n');
      const chars = cjkCount(text);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          if (typeof toast === 'function') toast(`已複製考場精簡版範文（${chars} 字）`);
        }).catch(() => {
          if (typeof toast === 'function') toast('瀏覽器未授權自動複製，請手動選取文字複製。');
        });
      } else if (typeof toast === 'function') {
        toast('瀏覽器不支援自動複製，請手動選取文字複製。');
      }
      return;
    }
  });

  document.addEventListener('input', e => {
    if (e.target && e.target.id === 'draft') {
      const r = (typeof R !== 'undefined' && typeof selected !== 'undefined') ? R.find(x => x.id === selected) : null;
      if (r) updateDraftMeter(r, e.target.value);
    }
  });
})();
