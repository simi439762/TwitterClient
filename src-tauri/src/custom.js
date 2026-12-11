(function () {
  // ==========================================
  // 0. ズームレベルの保存と自動復元
  // ==========================================
  const ZOOM_STORAGE_KEY = 'custom_x_zoom_level';
  let currentZoom = parseFloat(localStorage.getItem(ZOOM_STORAGE_KEY)) || 1.0;

  function applyZoom(zoom) {
    // 0.5倍（50%）〜 2.5倍（250%）の範囲に制限
    currentZoom = Math.min(2.5, Math.max(0.5, Math.round(zoom * 100) / 100));
    localStorage.setItem(ZOOM_STORAGE_KEY, currentZoom.toString());
    if (document.documentElement) {
      document.documentElement.style.zoom = currentZoom;
    }
  }

  // キーボード操作（Ctrl + / Ctrl - / Ctrl 0）のフック
  window.addEventListener('keydown', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;

    if (e.key === '+' || e.key === '=' || e.key === ';') {
      e.preventDefault();
      applyZoom(currentZoom + 0.1);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      applyZoom(currentZoom - 0.1);
    } else if (e.key === '0') {
      e.preventDefault();
      applyZoom(1.0);
    }
  }, { passive: false });

  // Ctrl + マウスホイールでのズーム操作のフック
  window.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    if (e.deltaY < 0) {
      applyZoom(currentZoom + 0.1);
    } else if (e.deltaY > 0) {
      applyZoom(currentZoom - 0.1);
    }
  }, { passive: false });

  // ==========================================
  // 1. カスタムCSS
  // ==========================================
  const CUSTOM_CSS = `
    [data-testid="GrokDrawer"],
    [data-testid="DMDrawer"],
    [data-testid="grokImgGen"],
    [data-testid="BottomBar"],
    [data-custom-hidden="true"] {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }

    #custom-nav-controls {
      position: fixed;
      top: 8px;
      left: 12px;
      z-index: 2147483647;
      display: flex;
      gap: 6px;
      background: rgba(15, 20, 25, 0.9);
      backdrop-filter: blur(8px);
      padding: 4px 8px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
    }

    #custom-nav-controls button {
      background: transparent;
      border: none;
      color: #eff3f4;
      cursor: pointer;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: bold;
    }

    #custom-nav-controls button:hover {
      background-color: rgba(239, 243, 244, 0.2);
    }

    header[role="banner"] > div > div > div:first-child {
      padding-top: 40px !important;
    }
  `;

  function injectStyles() {
    if (!document.head) return;
    if (!document.getElementById('custom-x-styles')) {
      const style = document.createElement('style');
      style.id = 'custom-x-styles';
      style.textContent = CUSTOM_CSS;
      document.head.appendChild(style);
    }
  }

  // ==========================================
  // 2. 左上のXロゴを画像に置換
  // ==========================================
  function replaceLogoWithTwitter() {
    const logoUrl = window.__CUSTOM_TWITTER_LOGO__;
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

  // ==========================================
  // 3. ナビボタン生成
  // ==========================================
  function createNavControls() {
    if (!document.body || document.getElementById('custom-nav-controls')) return;
    const container = document.createElement('div');
    container.id = 'custom-nav-controls';
    [
      { label: '←', title: '戻る', onClick: () => window.history.back() },
      { label: '→', title: '進む', onClick: () => window.history.forward() },
      { label: '↻', title: '再読み込み', onClick: () => window.location.reload() }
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

  // ==========================================
  // 4. サイドバー項目 & 右下のGrok・DMボタンを非表示
  // ==========================================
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

  // ==========================================
  // 5. プロフィール遷移時に自動で /all を付与
  // ==========================================
  const RESERVED_PATHS = new Set([
    '', 'home', 'explore', 'notifications', 'messages', 'chat',
    'bookmarks', 'history', 'articles', 'lists', 'topics',
    'communities', 'settings', 'compose', 'search', 'i', 'intent', 'tos', 'privacy', 'grok'
  ]);

  function redirectProfileToAll() {
    const path = window.location.pathname;
    const match = path.match(/^\/([^\/]+)\/?$/);
    if (!match) return;
    const segment = match[1].toLowerCase();
    if (!RESERVED_PATHS.has(segment)) {
      const targetUrl = `/${match[1]}/all${window.location.search}${window.location.hash}`;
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

  function tick() {
    applyZoom(currentZoom);
    injectStyles();
    createNavControls();
    replaceLogoWithTwitter();
    hideUnwantedElements();
  }

  // 画面が表示されている時だけ定期チェックを実行（裏に回ったら完全停止）
  setInterval(() => {
    if (!document.hidden) {
      tick();
    }
  }, 500);

  // 裏に隠れた時は動画バッファを解放してメモリを空ける
  function releaseMediaMemory() {
    document.querySelectorAll('video').forEach((v) => {
      try {
        v.pause();
        v.removeAttribute('src');
        v.load();
      } catch (_) {}
    });
  }

  // 画面が表示されている時だけ定期チェックを実行
  setInterval(() => {
    if (!document.hidden) {
      tick();
    }
  }, 500);

  // ウィンドウの裏表切り替え時の処理
  window.addEventListener('blur', () => {
    releaseMediaMemory();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      releaseMediaMemory();
    } else {
      tick();
    }
  });

  window.addEventListener('DOMContentLoaded', () => {
    tick();
    redirectProfileToAll();
  });

  // ==========================================
  // 6. 外部URLクリック・window.openを横取りしてデフォルトブラウザへ渡す
  // ==========================================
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

  // 通常クリック（左クリック）をキャプチャフェーズで横取り
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (isExternalHref(href)) {
      e.preventDefault();
      e.stopPropagation();
      // Rust側の on_navigation を発火させてデフォルトブラウザで開く（画面自体は遷移しない）
      window.location.assign(anchor.href);
    }
  }, true);

  // ホイールクリック（中クリック）も同様に外部ブラウザへ渡す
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

  // JS経由の window.open() も外部URLなら on_navigation へ流す
  const origWindowOpen = window.open;
  window.open = function (url, target, features) {
    if (typeof url === 'string' && isExternalHref(url)) {
      window.location.assign(url);
      return null;
    }
    return origWindowOpen ? origWindowOpen.call(window, url, target, features) : null;
  };


})();
