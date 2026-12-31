/* =========================================================================
   StayPilot Pilot — calm motion & light presence
   Non-destructive layer on the compiled app.
   ========================================================================= */
(function () {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VIEW_MODE_KEY = 'staypilot_view_mode_v1';
  const VALID_MODES = ['auto', 'mobile', 'computer'];

  function readViewMode() {
    try {
      const saved = localStorage.getItem(VIEW_MODE_KEY);
      if (saved && VALID_MODES.includes(saved)) return saved;
    } catch {}
    return 'auto';
  }

  function applyViewModeAttr(mode) {
    const html = document.documentElement;
    if (mode === 'mobile' || mode === 'computer') {
      html.setAttribute('data-sp-layout', mode);
    } else {
      html.removeAttribute('data-sp-layout');
    }
  }
  applyViewModeAttr(readViewMode());

  let pendingToast = null;
  (function handleAuthCallback() {
    try {
      const rawHash = window.location.hash || '';
      if (rawHash.includes('access_token=') || rawHash.includes('error_description=')) {
        const queryPart = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
        const params = new URLSearchParams(queryPart);
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');
        const type = params.get('type') || '';
        const errDesc = params.get('error_description');

        if (accessToken) {
          localStorage.setItem('staypilot_token', accessToken);
          if (refreshToken) localStorage.setItem('staypilot_refresh_token', refreshToken);
          const nextHash = type === 'recovery' ? '#/reset-password' : '#/dashboard';
          window.history.replaceState(null, '', window.location.pathname + window.location.search + nextHash);
          pendingToast =
            type === 'recovery'
              ? 'Verification complete. You can now set a new password.'
              : 'Email confirmed! Welcome to StayPilot.';
        } else if (errDesc) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search + '#/login');
          pendingToast = errDesc;
        }
      }
    } catch {}
  })();

  function showPendingToast() {
    if (!pendingToast) return;
    const msg = pendingToast;
    pendingToast = null;
    const toast = document.createElement('div');
    toast.setAttribute('role', 'status');
    toast.textContent = msg;
    toast.style.cssText =
      'position:fixed;bottom:82px;right:20px;z-index:10001;padding:12px 18px;border-radius:10px;background:#0b192c;color:#fff;border:1px solid rgba(45,212,191,0.45);font-size:13px;font-weight:600;box-shadow:0 12px 28px -10px rgba(0,0,0,0.4);transition:opacity 280ms ease,transform 280ms ease;';
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      setTimeout(() => toast.remove(), 300);
    }, 4800);
  }

  let scrollBar = null;
  let routeBar = null;

  function ensureBars() {
    if (!scrollBar) {
      scrollBar = document.createElement('div');
      scrollBar.id = 'sp-scroll-bar';
      document.body.appendChild(scrollBar);
    }
    if (!routeBar) {
      routeBar = document.createElement('div');
      routeBar.id = 'sp-route-progress';
      document.body.appendChild(routeBar);
    }
  }

  function updateScrollBar() {
    if (!scrollBar) return;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    scrollBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  }

  function pulseRouteBar() {
    if (!routeBar || prefersReducedMotion) return;
    routeBar.classList.remove('is-active');
    void routeBar.offsetWidth;
    routeBar.classList.add('is-active');
  }

  const revealed = new WeakSet();
  let revealObserver = null;

  function getRevealObserver() {
    if (revealObserver) return revealObserver;
    if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion) return null;
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );
    return revealObserver;
  }

  function markReveal(el, delayMs) {
    if (!el || revealed.has(el)) return;
    revealed.add(el);
    el.classList.add('sp-reveal');
    if (delayMs > 0) el.style.setProperty('--sp-delay', Math.min(delayMs, 360) + 'ms');
    const obs = getRevealObserver();
    if (!obs) {
      el.classList.add('is-visible');
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      requestAnimationFrame(() => el.classList.add('is-visible'));
    } else {
      obs.observe(el);
    }
    setTimeout(() => el.classList.add('is-visible'), 800);
  }

  function enhanceButtons(root) {
    const btns = root.querySelectorAll('a, button');
    for (const btn of btns) {
      if (btn.dataset.spLive) continue;
      const cls = btn.className || '';
      if (
        typeof cls === 'string' &&
        (cls.includes('bg-teal-600') ||
          cls.includes('bg-teal-500') ||
          cls.includes('bg-[#0b192c]') ||
          cls.includes('bg-teal-700'))
      ) {
        btn.classList.add('sp-btn-live');
        btn.dataset.spLive = '1';
      }
    }
  }

  function enhanceCards(root) {
    const cards = root.querySelectorAll(
      '[class*="rounded-xl"], [class*="rounded-2xl"], [class*="shadow-sm"], [class*="border"]'
    );
    for (const card of cards) {
      if (card.dataset.spCard) continue;
      const cls = card.className || '';
      if (typeof cls !== 'string') continue;
      if (card.offsetHeight < 48 || card.offsetWidth < 120) continue;
      if (cls.includes('fixed') || cls.includes('absolute')) continue;
      card.classList.add('sp-card-live');
      card.dataset.spCard = '1';
    }
  }

  function enhanceHero() {
    const hero = document.querySelector('#root section.relative.overflow-hidden');
    if (!hero || hero.dataset.spHero) return;
    hero.dataset.spHero = '1';
    hero.classList.add('sp-hero-enhanced');
    const wash = document.createElement('div');
    wash.className = 'sp-hero-wash';
    wash.dataset.spInjected = '1';
    hero.insertBefore(wash, hero.firstChild);
  }

  const HIGHLIGHT_RE =
    /(0%-?commission|2[×x] capacity|unlimited rooms|two-way ota|99\.95%|15-min|4-hr|4-hour|sso|white-label|rate-parity|night audit|smart-lock|executive|forecasting|qr pass)/i;

  function addRibbon(card, type, text) {
    if (card.querySelector('.sp-tier-ribbon')) return;
    const ribbon = document.createElement('span');
    ribbon.className = 'sp-tier-ribbon sp-tier-ribbon--' + type;
    ribbon.textContent = text;
    card.style.position = card.style.position || 'relative';
    card.appendChild(ribbon);
  }

  function enhanceTiers(root) {
    const candidates = root.querySelectorAll('[class*="rounded"], [class*="border"]');
    for (const card of candidates) {
      if (card.dataset.spTier) continue;
      const text = (card.textContent || '').toLowerCase();
      if (!text.includes('month') && !text.includes('year') && !text.includes('plan')) continue;
      if (text.includes('professional') || text.includes('pro ') || text.includes('pro\n')) {
        card.classList.add('sp-tier-card', 'sp-tier-pro');
        addRibbon(card, 'pro', 'Most chosen');
        card.dataset.spTier = 'pro';
      } else if (text.includes('enterprise')) {
        card.classList.add('sp-tier-card', 'sp-tier-ent');
        addRibbon(card, 'ent', 'For groups');
        card.dataset.spTier = 'ent';
      } else if (text.includes('starter') || text.includes('free')) {
        card.classList.add('sp-tier-card', 'sp-tier-free');
        addRibbon(card, 'free', 'Start free');
        card.dataset.spTier = 'free';
      }
      card.querySelectorAll('li').forEach((li) => {
        if (HIGHLIGHT_RE.test(li.textContent || '')) {
          li.classList.add('sp-feat-highlight');
        }
      });
    }
  }

  function ensureLiveClock() {
    if (document.getElementById('sp-live-clock')) return;
    const header =
      document.querySelector('header') ||
      document.querySelector('#root nav') ||
      document.querySelector('#root [class*="sticky"]');
    if (!header) return;
    const chip = document.createElement('div');
    chip.id = 'sp-live-clock';
    chip.className = 'sp-live-clock';
    chip.innerHTML = '<span class="sp-live-dot" aria-hidden="true"></span><span data-sp-time></span>';
    chip.style.cssText = 'margin-left:auto;padding-left:12px;';
    if (header.offsetHeight < 36 || header.offsetHeight > 96) return;
    try {
      header.appendChild(chip);
    } catch {
      return;
    }
    function tick() {
      const el = chip.querySelector('[data-sp-time]');
      if (!el) return;
      const now = new Date();
      el.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    tick();
    setInterval(tick, 30000);
  }

  function enhanceRows(root) {
    const rows = root.querySelectorAll('tbody tr, [role="row"]');
    for (const row of rows) {
      if (row.dataset.spRow) continue;
      row.classList.add('sp-row-live');
      row.dataset.spRow = '1';
    }
  }

  let lastPath = location.href;
  function onRouteMaybe() {
    if (location.href === lastPath) return;
    lastPath = location.href;
    pulseRouteBar();
    const main = document.querySelector('#root main') || document.querySelector('#root > div');
    if (main) {
      main.classList.remove('sp-route-enter');
      void main.offsetWidth;
      main.classList.add('sp-route-enter');
    }
    setTimeout(runPass, 80);
    setTimeout(runPass, 400);
  }

  function runPass() {
    ensureBars();
    enhanceHero();
    const root = document.getElementById('root') || document.body;
    enhanceButtons(root);
    enhanceCards(root);
    enhanceTiers(root);
    enhanceRows(root);
    ensureLiveClock();

    const sections = root.querySelectorAll('section, [class*="grid"] > div, main > div');
    let delay = 0;
    sections.forEach((el, i) => {
      if (i > 14) return;
      markReveal(el, delay);
      delay += 40;
    });

    showPendingToast();
  }

  function start() {
    ensureBars();
    updateScrollBar();
    window.addEventListener('scroll', updateScrollBar, { passive: true });
    window.addEventListener('resize', updateScrollBar, { passive: true });

    window.addEventListener('hashchange', onRouteMaybe);
    const origPush = history.pushState;
    const origReplace = history.replaceState;
    history.pushState = function () {
      origPush.apply(this, arguments);
      onRouteMaybe();
    };
    history.replaceState = function () {
      origReplace.apply(this, arguments);
      onRouteMaybe();
    };

    const mo = new MutationObserver(() => {
      runPass();
    });
    const root = document.getElementById('root');
    if (root) {
      mo.observe(root, { childList: true, subtree: true });
    }

    runPass();
    setTimeout(runPass, 600);
    setTimeout(runPass, 1800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
