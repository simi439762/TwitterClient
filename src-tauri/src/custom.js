(function () {
const U = String.fromCharCode(95);
const UU = U + U;
const ZOOM_STORAGE_KEY = 'custom_x_zoom_level';
let currentZoom = parseFloat(localStorage.getItem(ZOOM_STORAGE_KEY)) || 1.0;
function updateZoomUI() {
const label = document.getElementById('custom-zoom-value-label');
if (label) {
label.textContent = Math.round(currentZoom * 100) + '%';
}
const slider = document.getElementById('custom-zoom-slider');
if (slider) {
slider.value = currentZoom.toString();
}
}
function applyZoom(zoom) {
currentZoom = Math.min(2.5, Math.max(0.5, Math.round(zoom * 100) / 100));
localStorage.setItem(ZOOM_STORAGE_KEY, currentZoom.toString());
updateZoomUI();
const zoomUrl = ['https://', 'set-zoom', '.local/?scale=', currentZoom.toString()].join('');
window.location.assign(zoomUrl);
}
window.addEventListener('keydown', (e) => {
if (!e.ctrlKey && !e.metaKey) return;
if (e.key === '+' || e.key === '=' || e.key === ';') {
e.preventDefault();
applyZoom(currentZoom + 0.1);
} else if (e.key === '-' || e.key === U) {
e.preventDefault();
applyZoom(currentZoom - 0.1);
} else if (e.key === '0') {
e.preventDefault();
applyZoom(1.0);
}
}, { passive: false });
window.addEventListener('wheel', (e) => {
if (!e.ctrlKey && !e.metaKey) return;
e.preventDefault();
if (e.deltaY < 0) {
applyZoom(currentZoom + 0.1);
} else if (e.deltaY > 0) {
applyZoom(currentZoom - 0.1);
}
}, { passive: false });
const THEME_STORAGE_KEY = 'custom_x_active_theme';
const BUILTIN_THEMES = {
default: {
name: '標準（X デフォルト）',
css: ''
},
twitter_classic: {
name: 'Twitter Classic（旧Twitterダークブルー）',
css: [
'html, body, #react-root, main, header[role="banner"], [data-testid="primaryColumn"], [role="tablist"], nav[aria-live="polite"], [data-testid="ScrollSnap-List"], [style*="background-color: rgb(0, 0, 0)"], [style*="background-color: rgb(21, 32, 43)"] {',
'  background-color: #15202b !important;',
'}',
'[style*="background-color: rgba(0, 0, 0, 0.65)"], [style*="background-color: rgba(21, 32, 43, 0.75)"] {',
'  background-color: rgba(21, 32, 43, 0.85) !important;',
'}',
'[data-testid="sidebarColumn"] section, [data-testid="sidebarColumn"] [role="region"], form[role="search"] > div, [style*="background-color: rgb(22, 24, 28)"], [style*="background-color: rgb(30, 39, 50)"] {',
'  background-color: #1e2732 !important;',
'  border-color: #38444d !important;',
'}',
'[style*="border-color: rgb(47, 51, 54)"] {',
'  border-color: #38444d !important;',
'}',
'[data-testid="SideNav_NewTweet_Button"], [data-testid="tweetButtonInline"], [data-testid="tweetButton"] {',
'  background-color: #1da1f2 !important;',
'  color: #ffffff !important;',
'}',
'a[role="tab"][aria-selected="true"] > div > div > div {',
'  background-color: #1da1f2 !important;',
'}'
].join('\n')
},
sakura_night: {
name: 'Sakura Night（桜ナイト）',
css: [
'html, body, #react-root, main, header[role="banner"], [data-testid="primaryColumn"], [role="tablist"], nav[aria-live="polite"], [data-testid="ScrollSnap-List"], [style*="background-color: rgb(0, 0, 0)"], [style*="background-color: rgb(21, 32, 43)"] {',
'  background-color: #1a1118 !important;',
'}',
'[style*="background-color: rgba(0, 0, 0, 0.65)"], [style*="background-color: rgba(21, 32, 43, 0.75)"] {',
'  background-color: rgba(26, 17, 24, 0.85) !important;',
'}',
'[data-testid="sidebarColumn"] section, [data-testid="sidebarColumn"] [role="region"], form[role="search"] > div, [style*="background-color: rgb(22, 24, 28)"], [style*="background-color: rgb(30, 39, 50)"] {',
'  background-color: #261823 !important;',
'  border-color: #42293c !important;',
'}',
'[style*="border-color: rgb(47, 51, 54)"] {',
'  border-color: #42293c !important;',
'}',
'[data-testid="SideNav_NewTweet_Button"], [data-testid="tweetButtonInline"], [data-testid="tweetButton"] {',
'  background-color: #ff6b9d !important;',
'  color: #ffffff !important;',
'}',
'a[role="tab"][aria-selected="true"] > div > div > div {',
'  background-color: #ff6b9d !important;',
'}'
].join('\n')
},
cyber_emerald: {
name: 'Cyber Emerald（エメラルドダーク）',
css: [
'html, body, #react-root, main, header[role="banner"], [data-testid="primaryColumn"], [role="tablist"], nav[aria-live="polite"], [data-testid="ScrollSnap-List"], [style*="background-color: rgb(0, 0, 0)"], [style*="background-color: rgb(21, 32, 43)"] {',
'  background-color: #0b1917 !important;',
'}',
'[style*="background-color: rgba(0, 0, 0, 0.65)"], [style*="background-color: rgba(21, 32, 43, 0.75)"] {',
'  background-color: rgba(11, 25, 23, 0.85) !important;',
'}',
'[data-testid="sidebarColumn"] section, [data-testid="sidebarColumn"] [role="region"], form[role="search"] > div, [style*="background-color: rgb(22, 24, 28)"], [style*="background-color: rgb(30, 39, 50)"] {',
'  background-color: #122623 !important;',
'  border-color: #21423d !important;',
'}',
'[style*="border-color: rgb(47, 51, 54)"] {',
'  border-color: #21423d !important;',
'}',
'[data-testid="SideNav_NewTweet_Button"], [data-testid="tweetButtonInline"], [data-testid="tweetButton"] {',
'  background-color: #00ba7c !important;',
'  color: #ffffff !important;',
'}',
'a[role="tab"][aria-selected="true"] > div > div > div {',
'  background-color: #00ba7c !important;',
'}'
].join('\n')
},
nord_frost: {
name: 'Nord Frost（ノード・ブルーグレー）',
css: [
'html, body, #react-root, main, header[role="banner"], [data-testid="primaryColumn"], [role="tablist"], nav[aria-live="polite"], [data-testid="ScrollSnap-List"], [style*="background-color: rgb(0, 0, 0)"], [style*="background-color: rgb(21, 32, 43)"] {',
'  background-color: #2e3440 !important;',
'}',
'[style*="background-color: rgba(0, 0, 0, 0.65)"], [style*="background-color: rgba(21, 32, 43, 0.75)"] {',
'  background-color: rgba(46, 52, 64, 0.85) !important;',
'}',
'[data-testid="sidebarColumn"] section, [data-testid="sidebarColumn"] [role="region"], form[role="search"] > div, [style*="background-color: rgb(22, 24, 28)"], [style*="background-color: rgb(30, 39, 50)"] {',
'  background-color: #3b4252 !important;',
'  border-color: #4c566a !important;',
'}',
'[style*="border-color: rgb(47, 51, 54)"] {',
'  border-color: #4c566a !important;',
'}',
'[data-testid="SideNav_NewTweet_Button"], [data-testid="tweetButtonInline"], [data-testid="tweetButton"] {',
'  background-color: #88c0d0 !important;',
'  color: #2e3440 !important;',
'}',
'a[role="tab"][aria-selected="true"] > div > div > div {',
'  background-color: #88c0d0 !important;',
'}'
].join('\n')
}
};
function applySavedTheme() {
if (!document.head) return;
const saved = localStorage.getItem(THEME_STORAGE_KEY) || 'default';
if (document.documentElement) {
document.documentElement.classList.toggle('custom-theme-active', saved !== 'default');
}
let styleEl = document.getElementById('custom-user-theme-style');
if (!styleEl) {
styleEl = document.createElement('style');
styleEl.id = 'custom-user-theme-style';
document.head.appendChild(styleEl);
} else if (document.head.lastElementChild !== styleEl) {
document.head.appendChild(styleEl);
}
if (saved.startsWith('file:')) {
const filename = saved.slice(5);
const map = window[UU + 'CUSTOM_THEMES_MAP' + UU] || {};
if (map[filename] !== undefined) {
if (styleEl.textContent !== map[filename]) {
styleEl.textContent = map[filename];
}
} else {
window[UU + 'onCustomThemesSynced'] = () => applySavedTheme();
const syncUrl = ['https://', 'themes-sync', '.local/'].join('');
window.location.assign(syncUrl);
}
} else if (BUILTIN_THEMES[saved]) {
if (styleEl.textContent !== BUILTIN_THEMES[saved].css) {
styleEl.textContent = BUILTIN_THEMES[saved].css;
}
} else {
styleEl.textContent = '';
}
}
const CUSTOM_CSS = [
'[data-testid="GrokDrawer"], [data-testid="DMDrawer"], [data-testid="grokImgGen"], [data-testid="BottomBar"], [data-custom-hidden="true"],',
'header[role="banner"] nav a[href="/i/connect_people"],',
'header[role="banner"] nav a[href="/i/grok"],',
'header[role="banner"] nav a[href="/i/premium_sign_up"],',
'header[role="banner"] nav a[href="/i/bookmarks"],',
'header[role="banner"] nav a[href="/i/verified-orgs-signup"],',
'header[role="banner"] nav a[href="/i/monetization"],',
'header[role="banner"] nav a[href="/i/spaces"],',
'header[role="banner"] nav a[href="/jobs"],',
'header[role="banner"] nav a[href*="/lists"],',
'header[role="banner"] nav a[href*="/communities"],',
'header[role="banner"] nav a[href*="/creators"],',
'header[role="banner"] nav a[href*="/studio"],',
'header[role="banner"] nav a[href*="/calls"],',
'header[role="banner"] nav a[href*="/chat/calls"],',
'header[role="banner"] nav a[aria-label*="Creator"],',
'header[role="banner"] nav a[aria-label*="クリエイター"] {',
'  display: none !important;',
'  visibility: hidden !important;',
'  pointer-events: none !important;',
'}',
'[data-testid="SideNav_AccountSwitcher_Button"],',
'div:has(> [data-testid="SideNav_AccountSwitcher_Button"]),',
'div:has(> div > [data-testid="SideNav_AccountSwitcher_Button"]) {',
'  display: flex !important;',
'  visibility: visible !important;',
'  opacity: 1 !important;',
'  pointer-events: auto !important;',
'}',
'html.custom-theme-active [style*="background-color: rgb(21, 32, 43)"],',
'html.custom-theme-active [style*="background-color: rgb(0, 0, 0)"],',
'html.custom-theme-active [style*="background-color: rgb(255, 255, 255)"] {',
'  background-color: transparent !important;',
'}',
'html.custom-theme-active [style*="background-color: rgba(21, 32, 43, 0.75)"],',
'html.custom-theme-active [style*="background-color: rgba(0, 0, 0, 0.65)"] {',
'  background-color: rgba(15, 20, 25, 0.88) !important;',
'}',
'[data-testid="videoPlayer"] [data-custom-hidden="true"],',
'[data-testid="videoComponent"] [data-custom-hidden="true"],',
':fullscreen [data-custom-hidden="true"],',
':-webkit-full-screen [data-custom-hidden="true"] {',
'  display: revert !important;',
'  visibility: visible !important;',
'  pointer-events: auto !important;',
'}',
':fullscreen #custom-nav-controls,',
':-webkit-full-screen #custom-nav-controls {',
'  display: none !important;',
'}',
'#custom-nav-controls {',
'  position: fixed;',
'  top: 8px;',
'  left: 12px;',
'  z-index: 2147483646;',
'  display: flex;',
'  gap: 4px;',
'  background: rgba(15, 20, 25, 0.9);',
'  backdrop-filter: blur(8px);',
'  padding: 4px 8px;',
'  border-radius: 9999px;',
'  border: 1px solid rgba(255, 255, 255, 0.2);',
'  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);',
'}',
'#custom-nav-controls button {',
'  background: transparent;',
'  border: none;',
'  color: #eff3f4;',
'  cursor: pointer;',
'  width: 26px;',
'  height: 26px;',
'  border-radius: 50%;',
'  display: flex;',
'  align-items: center;',
'  justify-content: center;',
'  font-size: 14px;',
'  font-weight: bold;',
'}',
'#custom-nav-controls button:hover {',
'  background-color: rgba(239, 243, 244, 0.2);',
'}',
'header[role="banner"] > div > div > div:first-child {',
'  padding-top: 40px !important;',
'}',
'#custom-settings-overlay {',
'  position: fixed;',
'  inset: 0;',
'  z-index: 2147483647;',
'  background: rgba(0, 0, 0, 0.65);',
'  backdrop-filter: blur(4px);',
'  display: flex;',
'  align-items: center;',
'  justify-content: center;',
'  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
'}',
'#custom-settings-modal {',
'  background: #15202b;',
'  color: #f7f9f9;',
'  border: 1px solid rgba(255, 255, 255, 0.18);',
'  border-radius: 16px;',
'  width: 420px;',
'  max-width: 92vw;',
'  padding: 20px 24px;',
'  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);',
'}',
'#custom-settings-modal h2 {',
'  margin: 0 0 14px 0;',
'  font-size: 18px;',
'  display: flex;',
'  justify-content: space-between;',
'  align-items: center;',
'}',
'#custom-settings-modal label {',
'  display: block;',
'  font-size: 13px;',
'  color: #8b98a5;',
'  margin-bottom: 6px;',
'}',
'#custom-settings-modal select {',
'  width: 100%;',
'  padding: 10px 12px;',
'  border-radius: 8px;',
'  border: 1px solid #38444d;',
'  background: #1e2732;',
'  color: #f7f9f9;',
'  font-size: 14px;',
'  outline: none;',
'}',
'.custom-zoom-row {',
'  display: flex;',
'  align-items: center;',
'  gap: 8px;',
'  background: #1e2732;',
'  border: 1px solid #38444d;',
'  border-radius: 8px;',
'  padding: 8px 12px;',
'}',
'.custom-zoom-row input[type="range"] {',
'  flex: 1;',
'  accent-color: #1d9bf0;',
'  cursor: pointer;',
'}',
'.custom-zoom-step-btn {',
'  background: #273340;',
'  color: #eff3f4;',
'  border: 1px solid #38444d;',
'  border-radius: 6px;',
'  padding: 4px 10px;',
'  font-size: 13px;',
'  font-weight: bold;',
'  cursor: pointer;',
'}',
'.custom-zoom-step-btn:hover {',
'  background: #334252;',
'}',
'.custom-modal-note {',
'  font-size: 12px;',
'  color: #8b98a5;',
'  margin-top: 12px;',
'  line-height: 1.5;',
'}',
'.custom-modal-btn-row {',
'  display: flex;',
'  gap: 10px;',
'  margin-top: 18px;',
'  justify-content: flex-end;',
'}',
'.custom-btn {',
'  padding: 8px 16px;',
'  border-radius: 9999px;',
'  border: none;',
'  font-size: 13px;',
'  font-weight: bold;',
'  cursor: pointer;',
'}',
'.custom-btn-secondary {',
'  background: #273340;',
'  color: #eff3f4;',
'  border: 1px solid #38444d;',
'}',
'.custom-btn-primary {',
'  background: #1d9bf0;',
'  color: #ffffff;',
'}'
].join('\n');
function injectStyles() {
if (!document.head) return;
if (!document.getElementById('custom-x-styles')) {
const style = document.createElement('style');
style.id = 'custom-x-styles';
style.textContent = CUSTOM_CSS;
document.head.appendChild(style);
}
}
function openSettingsModal() {
if (document.getElementById('custom-settings-overlay')) return;
const map = window[UU + 'CUSTOM_THEMES_MAP' + UU] || {};
const customFiles = Object.keys(map).sort();
const currentSaved = localStorage.getItem(THEME_STORAGE_KEY) || 'default';
const overlay = document.createElement('div');
overlay.id = 'custom-settings-overlay';
const modal = document.createElement('div');
modal.id = 'custom-settings-modal';
const titleRow = document.createElement('h2');
const titleSpan = document.createElement('span');
titleSpan.textContent = 'TwitterClient 設定';
const closeX = document.createElement('button');
closeX.textContent = '✕';
closeX.style.cssText = 'background:none;border:none;color:#8b98a5;cursor:pointer;font-size:18px;';
titleRow.appendChild(titleSpan);
titleRow.appendChild(closeX);
const label = document.createElement('label');
label.textContent = 'カラーテーマ選択';
const select = document.createElement('select');
const builtinGroup = document.createElement('optgroup');
builtinGroup.label = '内蔵カラーテーマ';
for (const [key, val] of Object.entries(BUILTIN_THEMES)) {
const opt = document.createElement('option');
opt.value = key;
opt.textContent = val.name;
if (currentSaved === key) opt.selected = true;
builtinGroup.appendChild(opt);
}
select.appendChild(builtinGroup);
if (customFiles.length > 0) {
const customGroup = document.createElement('optgroup');
customGroup.label = 'カスタムCSSフォルダ (themes)';
for (const file of customFiles) {
const opt = document.createElement('option');
opt.value = 'file:' + file;
opt.textContent = file;
if (currentSaved === 'file:' + file) opt.selected = true;
customGroup.appendChild(opt);
}
select.appendChild(customGroup);
}
const zoomHeader = document.createElement('div');
zoomHeader.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-top:14px;margin-bottom:6px;';
const zoomLabel = document.createElement('label');
zoomLabel.textContent = 'ズームレベル';
zoomLabel.style.marginBottom = '0';
const zoomValueLabel = document.createElement('span');
zoomValueLabel.id = 'custom-zoom-value-label';
zoomValueLabel.style.cssText = 'font-size:13px;font-weight:bold;color:#1d9bf0;';
zoomValueLabel.textContent = Math.round(currentZoom * 100) + '%';
zoomHeader.appendChild(zoomLabel);
zoomHeader.appendChild(zoomValueLabel);
const zoomRow = document.createElement('div');
zoomRow.className = 'custom-zoom-row';
const minusBtn = document.createElement('button');
minusBtn.type = 'button';
minusBtn.className = 'custom-zoom-step-btn';
minusBtn.textContent = '−';
minusBtn.title = '縮小 (-10%)';
const zoomSlider = document.createElement('input');
zoomSlider.id = 'custom-zoom-slider';
zoomSlider.type = 'range';
zoomSlider.min = '0.5';
zoomSlider.max = '2.5';
zoomSlider.step = '0.05';
zoomSlider.value = currentZoom.toString();
const plusBtn = document.createElement('button');
plusBtn.type = 'button';
plusBtn.className = 'custom-zoom-step-btn';
plusBtn.textContent = '＋';
plusBtn.title = '拡大 (+10%)';
const resetBtn = document.createElement('button');
resetBtn.type = 'button';
resetBtn.className = 'custom-zoom-step-btn';
resetBtn.textContent = '100%';
resetBtn.title = '標準倍率にリセット';
zoomRow.appendChild(minusBtn);
zoomRow.appendChild(zoomSlider);
zoomRow.appendChild(plusBtn);
zoomRow.appendChild(resetBtn);
const note = document.createElement('p');
note.className = 'custom-modal-note';
note.textContent = '※「テーマフォルダを開く」から .css ファイルや背景画像を追加・編集したあとは、アプリを再起動（↻ではなくウィンドウを閉じて開き直す）すると反映されます。';
const btnRow = document.createElement('div');
btnRow.className = 'custom-modal-btn-row';
const folderBtn = document.createElement('button');
folderBtn.className = 'custom-btn custom-btn-secondary';
folderBtn.textContent = 'テーマフォルダを開く';
const doneBtn = document.createElement('button');
doneBtn.className = 'custom-btn custom-btn-primary';
doneBtn.textContent = '閉じる';
btnRow.appendChild(folderBtn);
btnRow.appendChild(doneBtn);
modal.appendChild(titleRow);
modal.appendChild(label);
modal.appendChild(select);
modal.appendChild(zoomHeader);
modal.appendChild(zoomRow);
modal.appendChild(note);
modal.appendChild(btnRow);
overlay.appendChild(modal);
document.body.appendChild(overlay);
const close = () => overlay.remove();
overlay.addEventListener('click', (e) => {
if (e.target === overlay) close();
});
closeX.addEventListener('click', close);
doneBtn.addEventListener('click', close);
select.addEventListener('change', (e) => {
localStorage.setItem(THEME_STORAGE_KEY, e.target.value);
applySavedTheme();
});
zoomSlider.addEventListener('input', (e) => {
const val = parseFloat(e.target.value);
if (!isNaN(val)) {
applyZoom(val);
}
});
minusBtn.addEventListener('click', () => applyZoom(currentZoom - 0.1));
plusBtn.addEventListener('click', () => applyZoom(currentZoom + 0.1));
resetBtn.addEventListener('click', () => applyZoom(1.0));
folderBtn.addEventListener('click', () => {
const targetUrl = ['https://', 'open-themes', '.local/'].join('');
window.location.assign(targetUrl);
});
}
function replaceLogoWithTwitter() {
const logoUrl = window[UU + 'CUSTOM_TWITTER_LOGO' + UU];
if (!logoUrl) return;
const banner = document.querySelector('header[role="banner"]');
if (!banner) return;
const candidates = [
...banner.querySelectorAll('h1 a[href="/home"] svg'),
...banner.querySelectorAll('a[aria-label="X"] svg')
];
for (const svg of candidates) {
if (svg.dataset.logoReplaced === 'true') continue;
const rect = svg.getBoundingClientRect();
if (rect.width >= 15 && rect.height >= 15 && rect.top >= 0 && rect.top < 150 && rect.left >= 0 && rect.left < 350) {
const img = document.createElement('img');
img.src = logoUrl;
img.style.width = '30px';
img.style.height = '30px';
img.style.objectFit = 'contain';
img.style.display = 'block';
img.dataset.logoReplaced = 'true';
svg.replaceWith(img);
break;
}
}
}
function createNavControls() {
if (!document.body || document.getElementById('custom-nav-controls')) return;
const container = document.createElement('div');
container.id = 'custom-nav-controls';
[
{ label: '←', title: '戻る', onClick: () => window.history.back() },
{ label: '→', title: '進む', onClick: () => window.history.forward() },
{ label: '↻', title: '再読み込み', onClick: () => window.location.reload() },
{ label: '⚙', title: 'テーマ・クライアント設定', onClick: () => openSettingsModal() }
].forEach(({ label, title, onClick }) => {
const btn = document.createElement('button');
btn.textContent = label;
btn.title = title;
btn.type = 'button';
btn.addEventListener('click', onClick);
container.appendChild(btn);
});
document.body.appendChild(container);
}
const BLOCKED_MENU_TEXTS = new Set([
'follow', 'フォロー',
'calls', '通話',
'creator studio', 'クリエイタースタジオ',
'premium', 'プレミアム',
'grok',
'lists', 'リスト',
'communities', 'コミュニティ',
'verified orgs', '認証済み組織',
'monetization', '収益化',
'ads', '広告',
'jobs', '求人',
'spaces', 'スペース',
'bookmarks', 'ブックマーク'
]);
function isInsideVideoPlayer(el) {
if (!el) return false;
return Boolean(
el.closest('[data-testid="videoPlayer"]') ||
el.closest('[data-testid="videoComponent"]') ||
el.closest('video')
);
}
function hideUnwantedElements() {
const linksAndButtons = document.querySelectorAll('header a, header button, nav a, nav button');
linksAndButtons.forEach((el) => {
if (
el.getAttribute('data-testid') === 'SideNav_AccountSwitcher_Button' ||
el.closest('[data-testid="SideNav_AccountSwitcher_Button"]') ||
el.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]')
) {
return;
}
const rect = el.getBoundingClientRect();
if (rect.left > 400) return;
const text = (el.textContent || '').trim().toLowerCase();
const aria = (el.getAttribute('aria-label') || '').trim().toLowerCase();
const isCreator = text.startsWith('creator') || text.startsWith('クリエイター') || aria.startsWith('creator') || aria.startsWith('クリエイター');
if (BLOCKED_MENU_TEXTS.has(text) || BLOCKED_MENU_TEXTS.has(aria) || isCreator) {
el.setAttribute('data-custom-hidden', 'true');
if (
el.parentElement &&
el.parentElement.children.length === 1 &&
!el.parentElement.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]')
) {
el.parentElement.setAttribute('data-custom-hidden', 'true');
}
}
});
if (document.fullscreenElement || document.webkitFullscreenElement) {
return;
}
const allInteractives = document.querySelectorAll('button, a[role="button"], div[role="button"], [data-testid*="Drawer"]');
allInteractives.forEach((el) => {
if (el.id === 'custom-nav-controls' || el.closest('#custom-nav-controls')) return;
if (el.closest('#custom-settings-overlay')) return;
if (el.closest('header[role="banner"]')) return;
if (
el.getAttribute('data-testid') === 'SideNav_AccountSwitcher_Button' ||
el.closest('[data-testid="SideNav_AccountSwitcher_Button"]') ||
el.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]')
) {
return;
}
if (isInsideVideoPlayer(el)) return;
if (el.getAttribute('data-custom-hidden') === 'true') return;
const rect = el.getBoundingClientRect();
if (rect.width === 0 || rect.height === 0) return;
const isBottomRight =
(window.innerWidth - rect.right) < 250 &&
(window.innerHeight - rect.bottom) < 250 &&
rect.width < 450 &&
rect.height < 200;
if (isBottomRight) {
let target = el;
while (target.parentElement && target.parentElement !== document.body) {
if (isInsideVideoPlayer(target.parentElement)) break;
if (target.parentElement.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]')) break;
const pRect = target.parentElement.getBoundingClientRect();
if (pRect.width <= 450 && pRect.height <= 250 && (window.innerWidth - pRect.right) < 250) {
target = target.parentElement;
} else {
break;
}
}
target.setAttribute('data-custom-hidden', 'true');
}
});
}
const RESERVED_PATHS = new Set([
'', 'home', 'explore', 'notifications', 'messages', 'chat',
'bookmarks', 'history', 'articles', 'lists', 'topics',
'communities', 'settings', 'compose', 'search', 'i', 'intent', 'tos', 'privacy', 'grok'
]);
const PROFILE_PATH_REGEX = new RegExp('^/([^/]+)/?$');
function redirectProfileToAll() {
const path = window.location.pathname;
const match = path.match(PROFILE_PATH_REGEX);
if (!match) return;
const userId = match.at(1);
if (!userId) return;
const segment = userId.toLowerCase();
if (!RESERVED_PATHS.has(segment)) {
const targetUrl = '/' + userId + '/all' + window.location.search + window.location.hash;
window.history.replaceState(null, '', targetUrl);
window.dispatchEvent(new PopStateEvent('popstate'));
}
}
const origPushState = history.pushState;
history.pushState = function (...args) {
origPushState.apply(this, args);
redirectProfileToAll();
};
window.addEventListener('popstate', redirectProfileToAll);
function isExternalHref(href) {
if (!href) return false;
try {
const url = new URL(href, window.location.origin);
if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
const host = url.hostname.toLowerCase();
const isInternal =
host === 'x.com' ||
host.endsWith('.x.com') ||
host === 'twitter.com' ||
host.endsWith('.twitter.com') ||
host.endsWith('.twimg.com');
return !isInternal;
} catch (err) {
return false;
}
}
document.addEventListener('click', (e) => {
const anchor = e.target.closest('a[href]');
if (!anchor) return;
const href = anchor.getAttribute('href');
if (isExternalHref(href)) {
e.preventDefault();
e.stopPropagation();
window.location.assign(anchor.href);
}
}, true);
document.addEventListener('auxclick', (e) => {
if (e.button !== 1) return;
const anchor = e.target.closest('a[href]');
if (!anchor) return;
const href = anchor.getAttribute('href');
if (isExternalHref(href)) {
e.preventDefault();
e.stopPropagation();
window.location.assign(anchor.href);
}
}, true);
const origWindowOpen = window.open;
window.open = function (url, target, features) {
if (typeof url === 'string' && isExternalHref(url)) {
window.location.assign(url);
return null;
}
return origWindowOpen ? origWindowOpen.call(window, url, target, features) : null;
};
function tick() {
injectStyles();
applySavedTheme();
createNavControls();
replaceLogoWithTwitter();
hideUnwantedElements();
}
window.addEventListener('blur', () => {
document.querySelectorAll('video').forEach((v) => {
try { v.pause(); } catch (err) {}
});
});
document.addEventListener('fullscreenchange', () => {
if (document.fullscreenElement) {
document.fullscreenElement.querySelectorAll('[data-custom-hidden="true"]').forEach((el) => {
el.removeAttribute('data-custom-hidden');
});
} else {
tick();
}
});
setInterval(() => {
if (!document.hidden) {
tick();
}
}, 200);
document.addEventListener('visibilitychange', () => {
if (!document.hidden) {
tick();
}
});
window.addEventListener('DOMContentLoaded', () => {
applyZoom(currentZoom);
applySavedTheme();
tick();
redirectProfileToAll();
});
})();