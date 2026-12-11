(function () {
const ZOOM_STORAGE_KEY = 'custom_x_zoom_level';
let currentZoom = parseFloat(localStorage.getItem(ZOOM_STORAGE_KEY)) || 1.0;
function getTauriCore() {
const t = window['\x5f\x5fTAURI\x5f\x5f'];
return t && t.core ? t.core : null;
}
function applyZoom(zoom) {
currentZoom = Math.min(2.5, Math.max(0.5, Math.round(zoom * 100) / 100));
localStorage.setItem(ZOOM_STORAGE_KEY, currentZoom.toString());
const core = getTauriCore();
if (core) {
core.invoke('set_webview_zoom', { scale: currentZoom }).catch(() => {});
}
}
window.addEventListener('keydown', (e) => {
if (!e.ctrlKey && !e.metaKey) return;
if (e.key === '+' || e.key === '=' || e.key === ';') {
e.preventDefault();
applyZoom(currentZoom + 0.1);
} else if (e.key === '-' || e.key === '\x5f') {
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
        'html, body, #react-root, main, header[role="banner"], [data-testid="primaryColumn"], [role="tablist"], nav[aria-live="polite"], [data-testid="ScrollSnap-List"], [style*="background-color: rgb(0, 0, 0)"] {',
        '  background-color: #15202b !important;',
        '}',
        '[style*="background-color: rgba(0, 0, 0, 0.65)"] {',
        '  background-color: rgba(21, 32, 43, 0.85) !important;',
        '}',
        '[data-testid="sidebarColumn"] section, [data-testid="sidebarColumn"] [role="region"], form[role="search"] > div, [style*="background-color: rgb(22, 24, 28)"] {',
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
        'html, body, #react-root, main, header[role="banner"], [data-testid="primaryColumn"], [role="tablist"], nav[aria-live="polite"], [data-testid="ScrollSnap-List"], [style*="background-color: rgb(0, 0, 0)"] {',
        '  background-color: #1a1118 !important;',
        '}',
        '[style*="background-color: rgba(0, 0, 0, 0.65)"] {',
        '  background-color: rgba(26, 17, 24, 0.85) !important;',
        '}',
        '[data-testid="sidebarColumn"] section, [data-testid="sidebarColumn"] [role="region"], form[role="search"] > div, [style*="background-color: rgb(22, 24, 28)"] {',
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
        'html, body, #react-root, main, header[role="banner"], [data-testid="primaryColumn"], [role="tablist"], nav[aria-live="polite"], [data-testid="ScrollSnap-List"], [style*="background-color: rgb(0, 0, 0)"] {',
        '  background-color: #0b1917 !important;',
        '}',
        '[style*="background-color: rgba(0, 0, 0, 0.65)"] {',
        '  background-color: rgba(11, 25, 23, 0.85) !important;',
        '}',
        '[data-testid="sidebarColumn"] section, [data-testid="sidebarColumn"] [role="region"], form[role="search"] > div, [style*="background-color: rgb(22, 24, 28)"] {',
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
        'html, body, #react-root, main, header[role="banner"], [data-testid="primaryColumn"], [role="tablist"], nav[aria-live="polite"], [data-testid="ScrollSnap-List"], [style*="background-color: rgb(0, 0, 0)"] {',
        '  background-color: #2e3440 !important;',
        '}',
        '[style*="background-color: rgba(0, 0, 0, 0.65)"] {',
        '  background-color: rgba(46, 52, 64, 0.85) !important;',
        '}',
        '[data-testid="sidebarColumn"] section, [data-testid="sidebarColumn"] [role="region"], form[role="search"] > div, [style*="background-color: rgb(22, 24, 28)"] {',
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
  async function applySavedTheme() {
    if (!document.head) return;
    let styleEl = document.getElementById('custom-user-theme-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'custom-user-theme-style';
      document.head.appendChild(styleEl);
    }

    const saved = localStorage.getItem(THEME_STORAGE_KEY) || 'default';

    if (saved.startsWith('file:')) {
      const filename = saved.slice(5);
      const map = window['\x5f\x5fCUSTOM_THEMES_MAP\x5f\x5f'] || {};
      if (map[filename] !== undefined) {
        styleEl.textContent = map[filename];
      } else {
        // まだ同期前ならRust側へ同期をリクエスト
        window['\x5f\x5fonCustomThemesSynced'] = () => applySavedTheme();
        const syncUrl = ['https://', 'themes-sync', '.local/'].join('');
        window.location.assign(syncUrl);
      }

    } else if (BUILTIN_THEMES[saved]) {
      styleEl.textContent = BUILTIN_THEMES[saved].css;
    } else {
      styleEl.textContent = '';
    }
  }
const CUSTOM_CSS = [
'[data-testid="GrokDrawer"], [data-testid="DMDrawer"], [data-testid="grokImgGen"], [data-testid="BottomBar"], [data-custom-hidden="true"] {',
'  display: none !important;',
'  visibility: hidden !important;',
'  pointer-events: none !important;',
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
'.custom-modal-note {',
'  font-size: 12px;',
'  color: #8b98a5;',
'  margin-top: 10px;',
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

    const map = window['\x5f\x5fCUSTOM_THEMES_MAP\x5f\x5f'] || {};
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

    folderBtn.addEventListener('click', () => {
      const targetUrl = ['https://', 'open-themes', '.local/'].join('');
      window.location.assign(targetUrl);
    });
  }
function replaceLogoWithTwitter() {
const logoUrl = window['\x5f\x5fCUSTOM_TWITTER_LOGO\x5f\x5f'];
if (!logoUrl) return;
const candidates = [
...document.querySelectorAll('[aria-label="X"] svg'),
...document.querySelectorAll('header svg')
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
function hideUnwantedElements() {
const linksAndButtons = document.querySelectorAll('header a, header button, nav a, nav button');
linksAndButtons.forEach((el) => {
const rect = el.getBoundingClientRect();
if (rect.left > 400) return;
const text = (el.textContent || '').trim().toLowerCase();
const aria = (el.getAttribute('aria-label') || '').trim().toLowerCase();
if (BLOCKED_MENU_TEXTS.has(text) || BLOCKED_MENU_TEXTS.has(aria)) {
el.setAttribute('data-custom-hidden', 'true');
if (el.parentElement && el.parentElement.children.length === 1) {
el.parentElement.setAttribute('data-custom-hidden', 'true');
}
}
});
const allInteractives = document.querySelectorAll('button, a[role="button"], div[role="button"], [data-testid*="Drawer"]');
allInteractives.forEach((el) => {
if (el.id === 'custom-nav-controls' || el.closest('#custom-nav-controls')) return;
if (el.closest('#custom-settings-overlay')) return;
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
} catch (_) {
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
createNavControls();
replaceLogoWithTwitter();
hideUnwantedElements();
}
window.addEventListener('blur', () => {
document.querySelectorAll('video').forEach((v) => {
try { v.pause(); } catch (_) {}
});
});
setInterval(() => {
if (!document.hidden) {
tick();
}
}, 500);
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