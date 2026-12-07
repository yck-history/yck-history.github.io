/* 歷史研習室 — 個人帳密與教師後台設定檔
 *
 * 【啟用步驟】
 * 完成 backend/google-apps-script/SETUP_GUIDE.md 後，把 Google Apps Script
 * 部署產生的網頁應用程式網址（格式：https://script.google.com/macros/s/.../exec）
 * 填入下方的 apiUrl 即可自動啟用「個人帳密登入＋學生瀏覽追蹤＋教師後台」。
 *
 * 當 apiUrl 為空字串 '' 時，網站會自動維持原有的「班級共用密碼」入口模式，不影響正常運作。
 */
window.HL_AUTH_CONFIG = {
  apiUrl: 'https://script.google.com/macros/s/AKfycbz9G9cJHQl7BxvDkwmuZyYspAC6vWaDHJ4sVNHA-svBwNG3QJ6_J7saKXsh1cyR-7DP/exec',
  allowStudentChangePassword: true,
  heartbeatIntervalSec: 45,
  idleTimeoutSec: 180
};
