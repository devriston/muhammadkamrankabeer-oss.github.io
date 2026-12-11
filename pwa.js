/* Devriston PWA helper
 * 1. Registers the service worker (offline reading).
 * 2. Shows a small "Install app" bar on phones that support it.
 * Add to every page with:  <script src="/pwa.js" defer></script>
 */
(function () {
  'use strict';

  /* ---------- 1. Service worker ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker
        .register('/service-worker.js', { scope: '/', updateViaCache: 'none' })
        .catch(function (err) { console.warn('Service worker not registered:', err); });
    });
  }

  /* ---------- 2. Install bar ---------- */
  var STORE_KEY = 'devriston-install-dismissed';
  var HIDE_DAYS = 14;

  function isInstalled() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  }

  function recentlyDismissed() {
    try {
      var t = parseInt(localStorage.getItem(STORE_KEY), 10);
      return t && (Date.now() - t) < HIDE_DAYS * 86400000;
    } catch (e) { return false; }
  }

  function rememberDismissal() {
    try { localStorage.setItem(STORE_KEY, String(Date.now())); } catch (e) { /* ignore */ }
  }

  if (isInstalled() || recentlyDismissed()) return;

  var bar = null;
  var deferredPrompt = null;

  function addStyles() {
    var css =
      '.dvx-bar{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));' +
      'z-index:2147483000;display:flex;align-items:center;gap:12px;max-width:520px;margin:0 auto;' +
      'padding:12px 12px 12px 16px;background:#1a6aff;color:#fff;border-radius:14px;' +
      'box-shadow:0 6px 24px rgba(0,0,0,.28);font:15px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '.dvx-text{flex:1;min-width:0}' +
      '.dvx-text strong{display:block;font-size:15px}' +
      '.dvx-text span{display:block;font-size:13px;opacity:.85}' +
      '.dvx-btn{border:0;border-radius:10px;padding:10px 16px;font:inherit;font-weight:600;cursor:pointer;' +
      'background:#fff;color:#1a6aff;min-height:44px}' +
      '.dvx-close{border:0;background:transparent;color:#fff;opacity:.8;font-size:22px;line-height:1;' +
      'width:44px;height:44px;cursor:pointer;border-radius:10px}' +
      '.dvx-bar.dvx-inline{position:static;max-width:none;margin:16px 0 0}' +
      '.dvx-btn:focus-visible,.dvx-close:focus-visible{outline:3px solid #fff;outline-offset:2px}';
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  function buildBar(title, hint, buttonLabel, onButton) {
    if (bar) return;
    addStyles();
    bar = document.createElement('div');
    bar.className = 'dvx-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Install Devriston');

    var text = document.createElement('div');
    text.className = 'dvx-text';
    var strong = document.createElement('strong');
    strong.textContent = title;
    var span = document.createElement('span');
    span.textContent = hint;
    text.appendChild(strong);
    text.appendChild(span);
    bar.appendChild(text);

    if (buttonLabel) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dvx-btn';
      btn.textContent = buttonLabel;
      btn.addEventListener('click', onButton);
      bar.appendChild(btn);
    }

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'dvx-close';
    close.setAttribute('aria-label', 'Dismiss');
    close.textContent = '\u00D7';
    close.addEventListener('click', function () {
      rememberDismissal();
      hideBar();
    });
    bar.appendChild(close);

    /* Pages with <div id="dvx-slot"></div> (e.g. resources.html) show the bar inline there */
    var slot = document.getElementById('dvx-slot');
    if (slot) { bar.className += ' dvx-inline'; slot.appendChild(bar); }
    else { document.body.appendChild(bar); }
  }

  function hideBar() {
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    bar = null;
  }

  /* Android / Chrome / Edge */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    buildBar('Read Devriston as an app', 'Open notes from your home screen. Works offline.', 'Install', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function (choice) {
        if (choice.outcome !== 'accepted') rememberDismissal();
        deferredPrompt = null;
        hideBar();
      });
    });
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    hideBar();
  });

  /* iPhone / iPad Safari has no install prompt, so show the steps instead */
  var ua = navigator.userAgent || '';
  var isIOS = /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isSafari = /safari/i.test(ua) && !/crios|fxios|edgios|opios/i.test(ua);
  if (isIOS && isSafari) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        if (isInstalled() || recentlyDismissed()) return;
        buildBar('Add Devriston to your home screen', 'Tap the Share button, then choose Add to Home Screen.', null, null);
      }, 3000);
    });
  }
})();
