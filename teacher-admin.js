/* 歷史研習室 — 教師後台（總覽統計、學生瀏覽明細、批量增刪帳密） */
(function () {
  'use strict';

  const MODULE_LABELS = {
    home: '學習首頁',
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
    skills: '答題技巧速覽',
    practice: '練習與回顧'
  };

  let adminTab = 'overview'; // overview | logs | accounts
  let adminDays = 7;
  let adminClass = '';
  let adminUserFilter = '';
  let adminModFilter = '';
  let adminSearch = '';
  let adminLoading = false;
  let adminError = '';

  let statsData = null;
  let usersData = [];
  let selectedUsers = new Set();
  let lastIssuedCreds = []; // 新建或重設後的帳密清單，供即時匯出／列印

  // 列印學生派發條專用容器
  const printSlipsBox = document.createElement('div');
  printSlipsBox.id = 'hlPrintSlips';
  printSlipsBox.className = 'admin-print-slips';
  document.body.appendChild(printSlipsBox);

  function safeEsc(s) {
    return typeof esc === 'function'
      ? esc(s)
      : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function fmtDur(sec) {
    const n = Math.max(0, Math.round(Number(sec || 0)));
    if (n === 0) return '0 分';
    if (n < 60) return `${n} 秒`;
    const h = Math.floor(n / 3600);
    const m = Math.floor((n % 3600) / 60);
    const s = n % 60;
    if (h > 0) return `${h} 小時 ${m} 分`;
    return s > 0 && m < 10 ? `${m} 分 ${s} 秒` : `${m} 分`;
  }

  function fmtTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).replace('T', ' ').slice(0, 16);
    const pad = x => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function csvCell(v) {
    const s = String(v ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function downloadCsv(filename, headers, rows) {
    const bom = '\uFEFF';
    const content = bom + [headers, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n');
    if (typeof download === 'function') {
      download(filename, content, 'text/csv;charset=utf-8');
    } else {
      const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  function printCredSlips(creds) {
    if (!creds.length) return;
    const siteUrl = location.origin + location.pathname;
    printSlipsBox.innerHTML = creds.map(c => `
      <div class="hl-slip-card">
        <div><b>歷史研習室 · 個人登入帳密</b></div>
        <div>班別／姓名：${safeEsc(c.className || '—')} ${safeEsc(c.name || '')}</div>
        <div>登入帳號：<code>${safeEsc(c.username)}</code></div>
        <div>初始密碼：<code>${safeEsc(c.password)}</code></div>
        <div style="font-size:11px;color:#555;margin-top:4px">網址：${safeEsc(siteUrl)}（登入後可自行更改密碼）</div>
      </div>
    `).join('');
    document.body.classList.add('printing-slips');
    const cleanup = () => document.body.classList.remove('printing-slips');
    window.addEventListener('afterprint', cleanup, { once: true });
    setTimeout(cleanup, 3000);
    window.print();
  }

  async function loadAdminData(force) {
    if (!window.HLAuth || !window.HLAuth.isTeacher()) return;
    if (adminLoading && !force) return;
    adminLoading = true;
    adminError = '';
    if (typeof render === 'function' && view === 'admin') render();

    try {
      const [st, us] = await Promise.all([
        window.HLAuth.apiCall('admin_stats', {
          days: adminDays,
          className: adminClass,
          username: adminUserFilter
        }),
        window.HLAuth.apiCall('admin_list_users', {})
      ]);
      statsData = st;
      usersData = us.users || [];
    } catch (err) {
      adminError = err && err.message ? err.message : '無法讀取教師後台資料，請檢查網路或後端部署狀態。';
    } finally {
      adminLoading = false;
      if (typeof render === 'function' && view === 'admin') render();
    }
  }

  // =========================================================================
  // 各分頁渲染
  // =========================================================================
  function renderOverviewTab() {
    if (!statsData) {
      return adminLoading
        ? '<div class="empty">正在從 Google 試算表載入最新統計數據…</div>'
        : '<div class="empty">暫無資料，請按右上角「重新整理」。</div>';
    }

    const kpi = statsData.kpi || {};
    const classes = statsData.classes || [];
    const mods = Object.entries(statsData.moduleSeconds || {}).sort((a, b) => b[1] - a[1]);
    const maxMod = Math.max(1, ...mods.map(x => x[1]));
    const students = statsData.students || [];
    const activePct = kpi.totalStudents ? Math.round((kpi.activeStudents / kpi.totalStudents) * 100) : 0;

    return `
      <div class="admin-toolbar noprint">
        <label>篩選班別
          <select id="adminClassFilter">
            <option value="">全部班別</option>
            ${classes.map(c => `<option value="${safeEsc(c)}" ${adminClass === c ? 'selected' : ''}>${safeEsc(c)}</option>`).join('')}
          </select>
        </label>
        <label>統計時段
          <select id="adminDaysFilter">
            <option value="1" ${adminDays === 1 ? 'selected' : ''}>近 24 小時</option>
            <option value="7" ${adminDays === 7 ? 'selected' : ''}>近 7 日</option>
            <option value="30" ${adminDays === 30 ? 'selected' : ''}>近 30 日</option>
            <option value="0" ${adminDays === 0 ? 'selected' : ''}>全部時間</option>
          </select>
        </label>
        <button type="button" data-admin-action="export-summary">⬇ 匯出統計報表 CSV</button>
      </div>

      <div class="admin-kpis">
        <div class="admin-kpi"><b>${kpi.totalStudents || 0}</b><small>學生總人數</small></div>
        <div class="admin-kpi"><b>${kpi.activeStudents || 0} <span class="small muted">(${activePct}%)</span></b><small>時段內曾登入人數</small></div>
        <div class="admin-kpi"><b>${kpi.totalSessions || 0}</b><small>累計登入次數</small></div>
        <div class="admin-kpi"><b>${fmtDur(kpi.totalSeconds || 0)}</b><small>全組有效溫習時長</small></div>
      </div>

      <section class="card" style="margin-bottom:20px">
        <h3>各功能模組停留時間分布</h3>
        <p class="small muted">僅計算網頁位於前景且未閒置的有效溫習時間。</p>
        ${mods.length
          ? mods.map(([m, sec]) => `
              <div class="barrow">
                <span>${safeEsc(MODULE_LABELS[m] || m)}</span>
                <div class="barbg"><i style="width:${Math.max(2, (sec / maxMod) * 100)}%"></i></div>
                <span>${fmtDur(sec)}</span>
              </div>
            `).join('')
          : '<p class="muted">此篩選時段尚未有瀏覽紀錄。</p>'}
      </section>

      <div class="sectionHead">
        <h2>學生溫習活躍度一覽（${students.length} 人）</h2>
        <small class="muted">按有效溫習時長由高至低排列</small>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>班別</th><th>帳號</th><th>姓名</th><th>狀態</th>
              <th>登入次數</th><th>有效溫習時長</th><th>最常用模組</th><th>最後登入</th><th>裝置</th><th>操作</th>
            </tr>
          </thead>
          <tbody>
            ${students.length
              ? students.map(s => `
                  <tr>
                    <td>${safeEsc(s.className || '—')}</td>
                    <td><b>${safeEsc(s.username)}</b></td>
                    <td>${safeEsc(s.name)}</td>
                    <td><span class="admin-status-pill ${s.status === 'active' ? 'active' : 'disabled'}">${s.status === 'active' ? '啟用' : '停用'}</span></td>
                    <td>${s.loginCount}</td>
                    <td><b>${fmtDur(s.seconds)}</b></td>
                    <td>${s.topModule ? safeEsc(MODULE_LABELS[s.topModule] || s.topModule) : '—'}</td>
                    <td>${fmtTime(s.lastLogin)}</td>
                    <td><small class="muted">${safeEsc(s.lastDevice || '—')}</small></td>
                    <td><button type="button" data-admin-inspect="${safeEsc(s.username)}" style="padding:4px 9px;font-size:12px">查看明細 →</button></td>
                  </tr>
                `).join('')
              : '<tr><td colspan="10" style="text-align:center;padding:28px;color:var(--muted)">尚未建立學生帳號，請前往「批量管理學生帳密」新增。</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderLogsTab() {
    if (!statsData) return '<div class="empty">正在載入瀏覽明細…</div>';
    const classes = statsData.classes || [];
    const studentOptions = usersData.filter(u => u.role !== 'teacher');
    const sessions = statsData.recentSessions || [];
    const activities = (statsData.recentActivities || []).filter(a => !adminModFilter || a.module === adminModFilter);

    return `
      <div class="admin-toolbar noprint">
        <label>班別
          <select id="adminClassFilter">
            <option value="">全部班別</option>
            ${classes.map(c => `<option value="${safeEsc(c)}" ${adminClass === c ? 'selected' : ''}>${safeEsc(c)}</option>`).join('')}
          </select>
        </label>
        <label>指定學生
          <select id="adminUserFilter">
            <option value="">全部學生</option>
            ${studentOptions.map(u => `<option value="${safeEsc(u.username)}" ${adminUserFilter.toLowerCase() === u.username.toLowerCase() ? 'selected' : ''}>${safeEsc((u.className ? u.className + ' ' : '') + u.username + ' ' + u.name)}</option>`).join('')}
          </select>
        </label>
        <label>統計時段
          <select id="adminDaysFilter">
            <option value="1" ${adminDays === 1 ? 'selected' : ''}>近 24 小時</option>
            <option value="7" ${adminDays === 7 ? 'selected' : ''}>近 7 日</option>
            <option value="30" ${adminDays === 30 ? 'selected' : ''}>近 30 日</option>
            <option value="0" ${adminDays === 0 ? 'selected' : ''}>全部時間</option>
          </select>
        </label>
        <label>功能模組
          <select id="adminModFilter">
            <option value="">全部模組</option>
            ${Object.entries(MODULE_LABELS).map(([k, v]) => `<option value="${k}" ${adminModFilter === k ? 'selected' : ''}>${safeEsc(v)}</option>`).join('')}
          </select>
        </label>
        <button type="button" data-admin-action="export-logs">⬇ 匯出明細 CSV</button>
      </div>

      <div class="sectionHead"><h2>近期登入時段紀錄（最新 ${sessions.length} 筆）</h2></div>
      <div class="admin-table-wrap" style="margin-bottom:24px">
        <table class="admin-table">
          <thead>
            <tr><th>登入時間</th><th>最後活躍</th><th>班別</th><th>帳號／姓名</th><th>時長</th><th>裝置</th><th>瀏覽過的模組</th></tr>
          </thead>
          <tbody>
            ${sessions.length
              ? sessions.map(s => `
                  <tr>
                    <td>${fmtTime(s.loginAt)}</td>
                    <td>${fmtTime(s.lastActiveAt)}</td>
                    <td>${safeEsc(s.className || '—')}</td>
                    <td><b>${safeEsc(s.username)}</b> ${safeEsc(s.name)}</td>
                    <td><b>${fmtDur(s.durationSec)}</b></td>
                    <td><small>${safeEsc(s.device || '—')}</small></td>
                    <td><small class="muted">${safeEsc(s.viewsSummary || '—')}</small></td>
                  </tr>
                `).join('')
              : '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--muted)">沒有符合條件的登入時段。</td></tr>'}
          </tbody>
        </table>
      </div>

      <div class="sectionHead"><h2>具體內容瀏覽明細（最新 ${activities.length} 筆）</h2></div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr><th>時間</th><th>班別</th><th>學生帳號</th><th>功能模組</th><th>瀏覽內容（課題／腦圖／試題）</th><th>停留時間</th></tr>
          </thead>
          <tbody>
            ${activities.length
              ? activities.map(a => `
                  <tr>
                    <td>${fmtTime(a.timestamp)}</td>
                    <td>${safeEsc(a.className || '—')}</td>
                    <td><b>${safeEsc(a.username)}</b></td>
                    <td><span class="tag teal">${safeEsc(MODULE_LABELS[a.module] || a.module)}</span></td>
                    <td>${safeEsc(a.itemTitle || a.itemId || '—')}</td>
                    <td><b>${fmtDur(a.durationSec)}</b></td>
                  </tr>
                `).join('')
              : '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--muted)">沒有符合條件的內容瀏覽紀錄。</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderAccountsTab() {
    const q = adminSearch.trim().toLowerCase();
    const classes = Array.from(new Set(usersData.filter(u => u.role !== 'teacher').map(u => u.className).filter(Boolean))).sort();
    const filtered = usersData.filter(u => {
      if (adminClass && u.role !== 'teacher' && u.className !== adminClass) return false;
      if (!q) return true;
      return `${u.username} ${u.name} ${u.className} ${u.note}`.toLowerCase().includes(q);
    });
    const studentFiltered = filtered.filter(u => u.role !== 'teacher');

    const issuedBox = lastIssuedCreds.length
      ? `<section class="admin-cred-box noprint">
          <h3>✅ 已產生／重設 ${lastIssuedCreds.length} 組帳密（請立即匯出或列印派發）</h3>
          <p class="small muted">基於安全原則，系統只儲存密碼雜湊值，關閉此區塊後將無法再檢視明文密碼。</p>
          <div class="actions">
            <button type="button" class="primary" data-admin-action="export-creds">⬇ 下載帳密派發 CSV</button>
            <button type="button" data-admin-action="print-creds">🖨️ 列印學生派發條</button>
            <button type="button" data-admin-action="clear-creds">收起此清單</button>
          </div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead><tr><th>班別</th><th>帳號</th><th>姓名</th><th>初始密碼</th></tr></thead>
              <tbody>
                ${lastIssuedCreds.map(c => `
                  <tr>
                    <td>${safeEsc(c.className || '—')}</td>
                    <td><b>${safeEsc(c.username)}</b></td>
                    <td>${safeEsc(c.name || '')}</td>
                    <td><span class="admin-cred-code">${safeEsc(c.password)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>`
      : '';

    return `
      ${issuedBox}
      <div class="admin-batch-grid noprint">
        <section class="card">
          <h3>方式一：按班別學號一鍵批產</h3>
          <p class="small muted">例如輸入班別 <b>5A</b>、起訖學號 <b>1–32</b>，自動產生 5A01～5A32 與防混淆 6 位隨機密碼。</p>
          <form id="adminRangeForm">
            <div class="admin-form-inline">
              <label>班別前綴（例：5A）<input id="rngClass" required placeholder="5A" maxlength="16"></label>
              <label>學號位數<select id="rngPad"><option value="2" selected>2 位（01–35）</option><option value="1">不補零（1–35）</option><option value="3">3 位（001）</option></select></label>
              <label>起始學號<input id="rngStart" type="number" min="1" max="999" value="1" required></label>
              <label>結束學號<input id="rngEnd" type="number" min="1" max="999" value="30" required></label>
            </div>
            <label>自訂統一初始密碼（留空則每人自動產生獨立隨機密碼）
              <input id="rngCustomPw" placeholder="留空最安全（自動隨機 6 位英數）" maxlength="32">
            </label>
            <button type="submit" class="primary">一鍵批量產生帳號 →</button>
          </form>
        </section>

        <section class="card">
          <h3>方式二：貼上學生名單批量匯入</h3>
          <p class="small muted">可直接從 Excel 複製貼上，每行格式：<code>帳號,姓名,班別,密碼(可留空)</code>（亦支援 Tab 分隔）。</p>
          <form id="adminPasteForm">
            <label for="pasteList">學生名單（每次最多 200 人）</label>
            <textarea id="pasteList" style="min-height:135px" placeholder="5A01,陳大文,5A&#10;5A02,李小明,5A&#10;5A03,黃美玲,5A"></textarea>
            <button type="submit" class="primary">批量建立名單帳號 →</button>
          </form>
        </section>
      </div>

      <div class="admin-toolbar noprint">
        <label>篩選班別
          <select id="adminClassFilter">
            <option value="">全部班別</option>
            ${classes.map(c => `<option value="${safeEsc(c)}" ${adminClass === c ? 'selected' : ''}>${safeEsc(c)}</option>`).join('')}
          </select>
        </label>
        <label>搜尋帳號／姓名
          <input id="adminAccountSearch" value="${safeEsc(adminSearch)}" placeholder="輸入 5A01 或姓名…">
        </label>
        <button type="button" data-admin-action="select-all-visible">全選目前學生（${studentFiltered.length}）</button>
        <button type="button" data-admin-action="clear-selection">取消選取</button>
      </div>

      ${selectedUsers.size > 0
        ? `<div class="admin-bulk-bar noprint">
            <b>已勾選 ${selectedUsers.size} 個學生帳號：</b>
            <button type="button" data-admin-action="bulk-reset">🔑 批量重設密碼</button>
            <button type="button" data-admin-action="bulk-disable">⛔ 批量停用</button>
            <button type="button" data-admin-action="bulk-enable">✅ 批量啟用</button>
            <button type="button" class="admin-danger" data-admin-action="bulk-delete">🗑️ 批量刪除</button>
          </div>`
        : ''}

      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th style="width:36px">選取</th>
              <th>角色／班別</th><th>帳號</th><th>姓名</th><th>狀態</th>
              <th>登入次數</th><th>總時長</th><th>最後登入</th><th>管理操作</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map(u => {
              const isT = u.role === 'teacher';
              const checked = selectedUsers.has(u.username);
              return `
                <tr>
                  <td>${isT ? '' : `<input type="checkbox" data-admin-check="${safeEsc(u.username)}" ${checked ? 'checked' : ''} style="width:auto;margin:0">`}</td>
                  <td>${isT ? '<span class="tag gold">教師</span>' : `<span class="tag teal">${safeEsc(u.className || '未分班')}</span>`}</td>
                  <td><b>${safeEsc(u.username)}</b></td>
                  <td>${safeEsc(u.name)}</td>
                  <td><span class="admin-status-pill ${u.status === 'active' ? 'active' : 'disabled'}">${u.status === 'active' ? '啟用' : '停用'}</span></td>
                  <td>${u.loginCount}</td>
                  <td>${fmtDur(u.totalSeconds)}</td>
                  <td>${fmtTime(u.lastLogin)}</td>
                  <td>
                    <div class="admin-row-actions">
                      <button type="button" data-admin-edit="${safeEsc(u.username)}">編輯</button>
                      <button type="button" data-admin-reset="${safeEsc(u.username)}">重設密碼</button>
                      ${isT ? '' : `<button type="button" data-admin-toggle="${safeEsc(u.username)}" data-admin-next="${u.status === 'active' ? 'disabled' : 'active'}">${u.status === 'active' ? '停用' : '啟用'}</button>`}
                      ${isT ? '' : `<button type="button" class="admin-danger" data-admin-del="${safeEsc(u.username)}">刪除</button>`}
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function adminPage() {
    if (!window.HLAuth || !window.HLAuth.isTeacher()) {
      return '<div class="empty"><h2>無權限存取</h2><p>此頁面僅限教師管理員帳號使用。</p><button type="button" class="primary" data-nav="home">返回首頁</button></div>';
    }

    if (!statsData && !adminLoading && !adminError) {
      setTimeout(() => loadAdminData(false), 0);
    }

    const body = adminTab === 'overview'
      ? renderOverviewTab()
      : adminTab === 'logs'
        ? renderLogsTab()
        : renderAccountsTab();

    return `
      <section class="admin-head noprint">
        <div>
          <span class="tag gold">TEACHER ADMIN CONSOLE</span>
          <h2>教師後台管理中心</h2>
          <p>批量產生／增刪學生帳密，並即時掌握全班登入紀錄、停留時間與課題／腦圖瀏覽進度。</p>
        </div>
        <div class="actions" style="margin:0">
          <button type="button" data-admin-action="refresh">${adminLoading ? '載入中…' : '🔄 重新整理數據'}</button>
          <button type="button" data-admin-action="change-own-pw">🔑 更改教師密碼</button>
        </div>
      </section>
      ${adminError ? `<div class="notice" role="alert"><b>讀取錯誤：</b>${safeEsc(adminError)}</div>` : ''}
      <div class="admin-tabs noprint">
        <button type="button" class="${adminTab === 'overview' ? 'active' : ''}" data-admin-tab="overview">📊 總覽與學生報表</button>
        <button type="button" class="${adminTab === 'logs' ? 'active' : ''}" data-admin-tab="logs">🕒 學生瀏覽明細</button>
        <button type="button" class="${adminTab === 'accounts' ? 'active' : ''}" data-admin-tab="accounts">👥 批量管理學生帳密（${usersData.filter(u => u.role !== 'teacher').length}）</button>
      </div>
      ${body}
    `;
  }

  // 掛載至全域 render()
  if (typeof render === 'function') {
    const prevRender = render;
    render = function () {
      if (typeof view === 'string' && view === 'admin') {
        document.querySelectorAll('[data-nav]').forEach(b =>
          b.classList.toggle('active', b.dataset.nav === 'admin')
        );
        const app = document.getElementById('app');
        if (app) app.innerHTML = adminPage();
      } else {
        prevRender.apply(this, arguments);
      }
    };
  }

  // =========================================================================
  // 事件處理
  // =========================================================================
  document.addEventListener('click', async e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const d = btn.dataset;

    if (d.adminTab) {
      adminTab = d.adminTab;
      if (typeof render === 'function') render();
      return;
    }

    if (d.adminInspect) {
      adminUserFilter = d.adminInspect;
      adminTab = 'logs';
      loadAdminData(true);
      return;
    }

    if (d.adminReset) {
      const target = d.adminReset;
      if (!confirm(`確定要為帳號「${target}」重設密碼嗎？舊密碼將即時失效。`)) return;
      try {
        const res = await window.HLAuth.apiCall('admin_reset_password', { usernames: [target] });
        lastIssuedCreds = res.reset || [];
        if (typeof toast === 'function') toast(`已重設 ${target} 的密碼，請於上方清單複製或列印。`);
        loadAdminData(true);
      } catch (err) {
        alert(err.message || '重設密碼失敗');
      }
      return;
    }

    if (d.adminToggle) {
      const target = d.adminToggle;
      const next = d.adminNext;
      try {
        await window.HLAuth.apiCall('admin_update_user', { username: target, status: next });
        if (typeof toast === 'function') toast(`已${next === 'active' ? '啟用' : '停用'}帳號 ${target}`);
        loadAdminData(true);
      } catch (err) {
        alert(err.message || '更新狀態失敗');
      }
      return;
    }

    if (d.adminEdit) {
      const u = usersData.find(x => x.username === d.adminEdit);
      if (!u) return;
      const newName = prompt(`修改「${u.username}」的姓名：`, u.name || '');
      if (newName === null) return;
      const newClass = prompt(`修改「${u.username}」的班別：`, u.className || '');
      if (newClass === null) return;
      try {
        await window.HLAuth.apiCall('admin_update_user', {
          username: u.username,
          name: newName.trim(),
          className: newClass.trim()
        });
        if (typeof toast === 'function') toast(`已更新 ${u.username} 的資料`);
        loadAdminData(true);
      } catch (err) {
        alert(err.message || '更新失敗');
      }
      return;
    }

    if (d.adminDel) {
      const target = d.adminDel;
      if (!confirm(`⚠️ 確定要永久刪除帳號「${target}」嗎？\n（歷史瀏覽紀錄仍保留在 Google 試算表中）`)) return;
      try {
        await window.HLAuth.apiCall('admin_delete_users', { usernames: [target] });
        selectedUsers.delete(target);
        if (typeof toast === 'function') toast(`已刪除帳號 ${target}`);
        loadAdminData(true);
      } catch (err) {
        alert(err.message || '刪除失敗');
      }
      return;
    }

    switch (d.adminAction) {
      case 'refresh':
        loadAdminData(true);
        break;
      case 'change-own-pw':
        if (window.HLAuth) window.HLAuth.openChangePasswordDialog();
        break;
      case 'export-creds':
        downloadCsv(
          `學生帳密派發清單-${new Date().toISOString().slice(0, 10)}.csv`,
          ['班別', '帳號', '姓名', '初始密碼'],
          lastIssuedCreds.map(c => [c.className, c.username, c.name, c.password])
        );
        break;
      case 'print-creds':
        printCredSlips(lastIssuedCreds);
        break;
      case 'clear-creds':
        lastIssuedCreds = [];
        if (typeof render === 'function') render();
        break;
      case 'export-summary':
        if (!statsData) break;
        downloadCsv(
          `學生溫習統計報表-${new Date().toISOString().slice(0, 10)}.csv`,
          ['班別', '帳號', '姓名', '狀態', '登入次數', '有效溫習秒數', '有效溫習時長', '最常用模組', '首次登入', '最後登入', '裝置'],
          (statsData.students || []).map(s => [
            s.className, s.username, s.name, s.status, s.loginCount, s.seconds, fmtDur(s.seconds),
            MODULE_LABELS[s.topModule] || s.topModule, fmtTime(s.firstLogin), fmtTime(s.lastLogin), s.lastDevice
          ])
        );
        break;
      case 'export-logs':
        if (!statsData) break;
        downloadCsv(
          `學生瀏覽明細-${new Date().toISOString().slice(0, 10)}.csv`,
          ['時間', '班別', '帳號', '模組', '瀏覽項目', '停留秒數', '停留時長'],
          (statsData.recentActivities || [])
            .filter(a => !adminModFilter || a.module === adminModFilter)
            .map(a => [fmtTime(a.timestamp), a.className, a.username, MODULE_LABELS[a.module] || a.module, a.itemTitle || a.itemId, a.durationSec, fmtDur(a.durationSec)])
        );
        break;
      case 'select-all-visible': {
        const q = adminSearch.trim().toLowerCase();
        usersData.forEach(u => {
          if (u.role === 'teacher') return;
          if (adminClass && u.className !== adminClass) return;
          if (q && !`${u.username} ${u.name} ${u.className} ${u.note}`.toLowerCase().includes(q)) return;
          selectedUsers.add(u.username);
        });
        if (typeof render === 'function') render();
        break;
      }
      case 'clear-selection':
        selectedUsers.clear();
        if (typeof render === 'function') render();
        break;
      case 'bulk-reset': {
        const list = Array.from(selectedUsers);
        if (!list.length || !confirm(`確定批量重設已選取的 ${list.length} 個學生密碼？`)) return;
        try {
          const res = await window.HLAuth.apiCall('admin_reset_password', { usernames: list });
          lastIssuedCreds = res.reset || [];
          selectedUsers.clear();
          if (typeof toast === 'function') toast(`已重設 ${lastIssuedCreds.length} 個帳號的密碼`);
          loadAdminData(true);
        } catch (err) { alert(err.message || '批量重設失敗'); }
        break;
      }
      case 'bulk-disable':
      case 'bulk-enable': {
        const nextStatus = d.adminAction === 'bulk-enable' ? 'active' : 'disabled';
        const list = Array.from(selectedUsers);
        if (!list.length || !confirm(`確定批量${nextStatus === 'active' ? '啟用' : '停用'} ${list.length} 個學生帳號？`)) return;
        try {
          for (const uname of list) {
            await window.HLAuth.apiCall('admin_update_user', { username: uname, status: nextStatus });
          }
          selectedUsers.clear();
          if (typeof toast === 'function') toast(`已完成批量狀態更新（${list.length} 人）`);
          loadAdminData(true);
        } catch (err) { alert(err.message || '批量更新失敗'); }
        break;
      }
      case 'bulk-delete': {
        const list = Array.from(selectedUsers);
        if (!list.length || !confirm(`⚠️ 確定要永久刪除已勾選的 ${list.length} 個學生帳號嗎？此操作無法還原！`)) return;
        try {
          const res = await window.HLAuth.apiCall('admin_delete_users', { usernames: list });
          selectedUsers.clear();
          if (typeof toast === 'function') toast(`已刪除 ${res.deleted || 0} 個學生帳號`);
          loadAdminData(true);
        } catch (err) { alert(err.message || '批量刪除失敗'); }
        break;
      }
    }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'adminClassFilter') {
      adminClass = t.value;
      loadAdminData(true);
    } else if (t.id === 'adminDaysFilter') {
      adminDays = Number(t.value);
      loadAdminData(true);
    } else if (t.id === 'adminUserFilter') {
      adminUserFilter = t.value;
      loadAdminData(true);
    } else if (t.id === 'adminModFilter') {
      adminModFilter = t.value;
      if (typeof render === 'function') render();
    } else if (t.dataset && t.dataset.adminCheck) {
      if (t.checked) selectedUsers.add(t.dataset.adminCheck);
      else selectedUsers.delete(t.dataset.adminCheck);
      if (typeof render === 'function') render();
    }
  });

  let accSearchTimer;
  document.addEventListener('input', e => {
    if (e.target.id !== 'adminAccountSearch') return;
    const val = e.target.value;
    const pos = e.target.selectionStart;
    clearTimeout(accSearchTimer);
    accSearchTimer = setTimeout(() => {
      adminSearch = val;
      if (typeof render === 'function') render();
      const inp = document.getElementById('adminAccountSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    }, 150);
  });

  // 批產表單送出
  document.addEventListener('submit', async e => {
    if (e.target.id === 'adminRangeForm') {
      e.preventDefault();
      const cls = document.getElementById('rngClass').value.trim().toUpperCase();
      const pad = Number(document.getElementById('rngPad').value || 2);
      const start = Number(document.getElementById('rngStart').value);
      const end = Number(document.getElementById('rngEnd').value);
      const customPw = document.getElementById('rngCustomPw').value.trim();

      if (!cls || !Number.isInteger(start) || !Number.isInteger(end) || start > end || end - start >= 200) {
        alert('請輸入正確的班別與學號範圍（單次上限 200 人）。');
        return;
      }
      const list = [];
      for (let i = start; i <= end; i++) {
        const num = pad > 1 ? String(i).padStart(pad, '0') : String(i);
        const uname = cls + num;
        list.push({ username: uname, name: `${cls} ${num}號`, className: cls, password: customPw });
      }

      const btn = e.target.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = '正在批量建立…'; }
      try {
        const res = await window.HLAuth.apiCall('admin_batch_create', { users: list });
        lastIssuedCreds = res.created || [];
        const skippedMsg = (res.skipped && res.skipped.length) ? `（略過 ${res.skipped.length} 個重複／無效帳號）` : '';
        if (typeof toast === 'function') toast(`成功建立 ${lastIssuedCreds.length} 個帳號${skippedMsg}`);
        loadAdminData(true);
      } catch (err) {
        alert(err.message || '批量建立失敗');
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '一鍵批量產生帳號 →'; }
      }
    }

    if (e.target.id === 'adminPasteForm') {
      e.preventDefault();
      const raw = document.getElementById('pasteList').value.trim();
      if (!raw) { alert('請貼上學生名單。'); return; }

      const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const list = lines.map(line => {
        const parts = line.split(/[\t,，]/).map(s => s.trim());
        return {
          username: parts[0] || '',
          name: parts[1] || parts[0] || '',
          className: parts[2] || '',
          password: parts[3] || ''
        };
      });

      const btn = e.target.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = '正在匯入建立…'; }
      try {
        const res = await window.HLAuth.apiCall('admin_batch_create', { users: list });
        lastIssuedCreds = res.created || [];
        document.getElementById('pasteList').value = '';
        const skippedMsg = (res.skipped && res.skipped.length) ? `（略過 ${res.skipped.length} 筆）` : '';
        if (typeof toast === 'function') toast(`成功建立 ${lastIssuedCreds.length} 個帳號${skippedMsg}`);
        loadAdminData(true);
      } catch (err) {
        alert(err.message || '批量匯入失敗');
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '批量建立名單帳號 →'; }
      }
    }
  });
})();
