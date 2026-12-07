# Google Apps Script 後端設定指南（約 2 分鐘完成）

本網站前端託管於 GitHub Pages（`https://yck-history.github.io/`），學生帳密、教師後台與瀏覽紀錄則儲存在你自己的 **Google 試算表（Google Sheets）** 內，完全免費且不會休眠。

---

## 步驟一：建立 Google 試算表
1. 打開你的 Google Drive，新建一份空白 **Google 試算表**，可命名為：`歷史研習室 — 學生帳密與瀏覽紀錄`。
2. （保持私人權限即可，**不要**把試算表設為公開！）

## 步驟二：貼上後端程式碼
1. 在試算表上方選單點選 **「擴充功能（Extensions）」→「Apps Script」**。
2. 將預設的 `Code.gs` 內容全部清空，把本倉庫中 `backend/google-apps-script/Code.gs` 的完整程式碼複製貼上，按 **Ctrl+S / ⌘S** 儲存。

## 步驟三：設定 3 個機密屬性（Script Properties）
1. 在 Apps Script 左側選單點選齒輪圖示 **「專案設定（Project Settings）」**。
2. 拉到最底下的 **「指令碼屬性（Script Properties）」**，點 **「新增指令碼屬性」**，加入以下項目：

| 屬性名稱 | 填入內容 | 說明 |
| :--- | :--- | :--- |
| `PACK_PASSWORD` | 你現有的班級共用密碼 | 學生登入成功後，由後端自動回傳給瀏覽器解密教材（不會出現在公開 GitHub 程式碼） |
| `TEACHER_INIT_PASSWORD` | 自訂一個教師初始密碼（例如 8 位以上） | 建立預設教師帳號 `teacher` 用，登入後可隨時在後台改密碼 |
| `TOKEN_SECRET` | （可留空，執行初始化時會自動產生 64 位隨機密鑰） | 簽署登入憑證用 |

3. 點 **「儲存指令碼屬性」**。

## 步驟四：初始化工作表與預設教師帳號
1. 回到左上方 **「編輯器（Editor）」**。
2. 在上方函式下拉選單選擇 **`setupSheets`**，按 **「執行（Run）」**。
3. 首次執行會彈出授權視窗：點 **「審查權限」→ 選你的 Google 帳號 →「進階」→「前往…（不安全）」→「允許」**。
4. 完成後回到試算表，應已自動建好三個工作表：`Users`、`SessionsLog`、`ActivityLog`，且 `Users` 內已建好帳號 `teacher`。

## 步驟五：部署為網頁應用程式（Web App）
1. 在 Apps Script 右上角點 **「部署（Deploy）」→「新增部署作業（New deployment）」**。
2. 左側齒輪點選類型：**「網頁應用程式（Web app）」**。
3. 設定如下：
   - **說明**：`v1 學生帳密與教師後台`
   - **執行身分（Execute as）**：**我（你的 Google 帳號）**
   - **誰可以存取（Who has access）**：**所有人（Anyone）**
4. 按 **「部署」**，複製產生的 **「網頁應用程式網址」**（格式為 `https://script.google.com/macros/s/AKfycb.../exec`）。

## 步驟六：把網址貼給網站啟用
將該網址填入倉庫根目錄的 [`auth-config.js`](../../auth-config.js) 的 `apiUrl` 欄位（或直接把該 `/exec` 網址貼給我，讓我幫你更新並推送上線！）。

---

### 日常維護與安全須知
- **密碼安全**：試算表 `Users` 只存放「隨機鹽值＋SHA-256 雜湊」，不存放明文密碼；批量建立或重設密碼時，請於教師後台即時按「匯出派發 CSV」或「列印派發條」。
- **如何更新後端程式**：若未來修改 `Code.gs`，請點 **「部署 → 管理部署作業 → 編輯 → 版本選『建立新版本』→ 部署」**，網址不會改變。
- **備份與清除舊紀錄**：可隨時在 Google 試算表把上學年的 `SessionsLog` / `ActivityLog` 另存副本後清空，系統即可輕盈迎接新學年。
