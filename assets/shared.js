/* ========================================================================
   MERIDIAN — SHARED JAVASCRIPT
   Used across all pages.
   ======================================================================== */

(function() {
  'use strict';

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ====== Auto year ======
  function setYear() {
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  }

  // ====== Theme toggle ======
  function initTheme() {
    const root = document.documentElement;
    const stored = localStorage.getItem('meridian-theme');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = stored || (systemDark ? 'dark' : 'light');
    root.classList.toggle('dark', initial === 'dark');
    document.querySelectorAll('#theme-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const isDark = root.classList.toggle('dark');
        localStorage.setItem('meridian-theme', isDark ? 'dark' : 'light');
      });
    });
  }

  // ====== Nav glass on scroll ======
  function initNavGlass() {
    const nav = document.querySelector('nav');
    if (!nav) return;
    const onScroll = () => nav.classList.toggle('glass', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ====== Highlight active nav link ======
  function initActiveNav() {
    const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('nav a[data-nav]').forEach(link => {
      const target = link.getAttribute('data-nav');
      if (target === path || (path === '' && target === 'index.html')) {
        link.classList.add('is-current');
      }
    });
  }

  // ====== Reveal on scroll ======
  function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('in-view'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    els.forEach(el => io.observe(el));
  }

  // ====== Word-by-word stagger ======
  function initWordStagger() {
    document.querySelectorAll('.reveal .word').forEach((w) => {
      const localIndex = Array.from(w.parentElement.children).indexOf(w);
      w.style.transitionDelay = (0.06 * localIndex) + 's';
    });
  }

  // ====== Custom cursor ======
  function initCursor() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    if (!dot || !ring) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    }
    loop();

    document.querySelectorAll('[data-cursor="hover"], a, button, summary').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });

    window.addEventListener('mouseleave', () => {
      dot.style.opacity = '0'; ring.style.opacity = '0';
    });
    window.addEventListener('mouseenter', () => {
      dot.style.opacity = '1'; ring.style.opacity = '1';
    });
  }

  // ====== Parallax ======
  function initParallax() {
    const els = document.querySelectorAll('[data-parallax]');
    if (!els.length) return;
    let ticking = false;

    function update() {
      els.forEach(el => {
        const strength = parseFloat(el.dataset.parallax || '0.1');
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2 - window.innerHeight / 2;
        const offset = -center * strength;
        el.style.transform = `translateY(${offset}px)`;
      });
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  // ====== Counter animation on view ======
  function initCounters() {
    const counters = document.querySelectorAll('.counter');
    if (!counters.length) return;
    const animate = (el) => {
      const target = parseInt(el.dataset.count || '0', 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1800;
      const start = performance.now();
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const v = Math.round(target * ease(t));
        el.textContent = v.toLocaleString() + suffix;
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animate(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(c => io.observe(c));
  }

  // ====== Sticky scroll narrative ======
  function initNarrative() {
    const container = document.getElementById('narrative-container');
    if (!container) return;
    const steps = container.querySelectorAll('.narrative-step');
    const visuals = container.querySelectorAll('.narrative-visual');
    const total = steps.length;
    if (!total) return;
    const isMobile = () => window.innerWidth < 1024;

    function update() {
      if (isMobile()) {
        steps.forEach(s => s.classList.add('is-active'));
        return;
      }
      const rect = container.getBoundingClientRect();
      const containerHeight = rect.height - window.innerHeight;
      const scrolled = -rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / containerHeight));
      const activeIndex = Math.min(total - 1, Math.floor(progress * total));

      steps.forEach((s, i) => s.classList.toggle('is-active', i === activeIndex));
      visuals.forEach((v, i) => v.classList.toggle('is-hidden', i !== activeIndex));
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // ====== Pinned horizontal scroll ======
  function initHScroll() {
    const container = document.querySelector('.h-scroll-container');
    const track = document.getElementById('h-scroll-track');
    const progress = document.getElementById('h-scroll-progress');
    if (!container || !track) return;

    const panels = track.querySelectorAll('.h-scroll-panel');
    const panelCount = panels.length;
    if (panelCount < 2) return;
    const isMobile = () => window.innerWidth < 1024;

    function update() {
      if (isMobile()) {
        track.style.transform = '';
        if (progress) progress.style.width = '0%';
        return;
      }
      const rect = container.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const scrolled = -rect.top;
      const p = Math.max(0, Math.min(1, scrolled / scrollable));
      const tx = -p * (panelCount - 1) * window.innerWidth;
      track.style.transform = `translateX(${tx}px)`;
      if (progress) progress.style.width = (p * 100) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // ====== Card cursor-tracking glow ======
  function initCardGlow() {
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }

  // ====== Hero mouse parallax ======
  function initHeroDrift() {
    if (REDUCED_MOTION) return;
    const hero = document.querySelector('.hero-drift-root');
    if (!hero) return;
    const cards = hero.querySelectorAll('.float-slow, .float-mid, .float-fast');
    cards.forEach((c, i) => c.setAttribute('data-mouse-drift', (i + 1) * 6));
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cards.forEach(c => {
        const s = parseFloat(c.dataset.mouseDrift) || 6;
        c.style.transform = `translate(${x * s}px, ${y * s}px)`;
      });
    });
    hero.addEventListener('mouseleave', () => {
      cards.forEach(c => c.style.transform = '');
    });
  }

  // ====== Interactive demo tabs ======
  function initDemoTabs() {
    const tabs = document.querySelectorAll('#demo-tabs .demo-tab');
    const views = document.querySelectorAll('.demo-view');
    const counter = document.getElementById('demo-counter');
    const title = document.getElementById('demo-title');
    const titles = ['workspace · Q2 / list', 'workspace · Q2 / board', 'workspace · Q2 / timeline', 'workspace · Q2 / graph'];
    if (!tabs.length) return;
    function activate(i) {
      tabs.forEach((t, idx) => t.classList.toggle('is-active', idx === i));
      views.forEach((v, idx) => v.classList.toggle('is-active', idx === i));
      if (counter) counter.textContent = (i + 1);
      if (title) title.textContent = titles[i] || titles[0];
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(i));
      tab.addEventListener('mouseenter', () => { if (!REDUCED_MOTION) tab.style.transform = 'translateX(4px)'; });
      tab.addEventListener('mouseleave', () => { tab.style.transform = ''; });
    });
    window.addEventListener('keydown', (e) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 4) { e.preventDefault(); activate(n - 1); }
    });
  }

  // ====== Pricing billing toggle ======
  function initBillingToggle() {
    const seg = document.getElementById('billing-toggle');
    if (!seg) return;
    const btns = seg.querySelectorAll('button');
    const pill = seg.querySelector('.seg-pill');
    const price = document.getElementById('team-price');
    const period = document.getElementById('team-period');

    function movePill(btn) {
      pill.style.left = btn.offsetLeft + 'px';
      pill.style.width = btn.offsetWidth + 'px';
    }
    function setBilling(mode, btn) {
      btns.forEach(b => b.classList.toggle('is-active', b === btn));
      movePill(btn);
      if (!price) return;
      const target = mode === 'annual' ? price.dataset.annual : price.dataset.monthly;
      price.classList.add('is-swapping');
      setTimeout(() => {
        price.textContent = target;
        if (period) period.textContent = mode === 'annual' ? 'billed annually' : 'billed monthly';
        price.classList.remove('is-swapping');
      }, 180);
    }
    btns.forEach(b => b.addEventListener('click', () => setBilling(b.dataset.billing, b)));
    requestAnimationFrame(() => movePill(btns[0]));
    window.addEventListener('resize', () => {
      const active = seg.querySelector('button.is-active');
      if (active) movePill(active);
    });
  }

  // ====== Showcase clickable room nav ======
  function initRoomNav() {
    const nav = document.getElementById('room-nav');
    const container = document.querySelector('.h-scroll-container');
    if (!nav || !container) return;
    const buttons = nav.querySelectorAll('button');
    const panelCount = buttons.length;

    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        const scrollable = container.offsetHeight - window.innerHeight;
        const target = container.offsetTop + (scrollable * (i / (panelCount - 1)));
        window.scrollTo({ top: target, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
      });
    });

    function syncActive() {
      const rect = container.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return;
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      const active = Math.min(panelCount - 1, Math.round(p * (panelCount - 1)));
      buttons.forEach((b, i) => b.classList.toggle('is-active', i === active));
    }
    window.addEventListener('scroll', syncActive, { passive: true });
    syncActive();
  }

  // ====== 3D card tilt ======
  function initTilt() {
    const tilts = document.querySelectorAll('[data-tilt]');
    tilts.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-y * 6).toFixed(2);
        const ry = (x * 6).toFixed(2);
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  // ====== Overlay system ======
  function initOverlay() {
    const root = document.getElementById('overlay-root');
    if (!root) return;
    const panels = root.querySelectorAll('.overlay-panel');
    let lastFocus = null;
    let currentId = null;

    function open(id, opener) {
      const panel = root.querySelector(`[data-overlay-id="${id}"]`);
      if (!panel) return;
      lastFocus = opener || document.activeElement;
      currentId = id;
      document.body.classList.add('overlay-open');
      root.setAttribute('aria-hidden', 'false');
      panels.forEach(p => p.classList.toggle('is-open', p === panel));
      requestAnimationFrame(() => {
        const focusable = panel.querySelector('input, button:not([data-close]), [href], textarea, select, [tabindex]:not([tabindex="-1"])');
        if (focusable) focusable.focus();
        else panel.focus();
      });
      if (id === 'palette') {
        const inp = panel.querySelector('#palette-input');
        if (inp) { inp.value = ''; setTimeout(() => inp.focus(), 200); filterPalette(''); }
      }
    }

    function close() {
      if (!currentId) return;
      document.body.classList.remove('overlay-open');
      root.setAttribute('aria-hidden', 'true');
      panels.forEach(p => p.classList.remove('is-open'));
      currentId = null;
      if (lastFocus && typeof lastFocus.focus === 'function') {
        try { lastFocus.focus(); } catch (_) {}
      }
    }

    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-open]');
      if (opener) {
        e.preventDefault();
        open(opener.getAttribute('data-open'), opener);
        return;
      }
      if (e.target.closest('[data-close]')) {
        e.preventDefault();
        close();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && currentId) { e.preventDefault(); close(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open('palette', document.activeElement);
      }
      if (e.key === 'Tab' && currentId) {
        const panel = root.querySelector('.overlay-panel.is-open');
        if (!panel) return;
        const focusables = panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    function filterPalette(q) {
      const items = root.querySelectorAll('#palette-results .palette-item');
      const lower = q.toLowerCase().trim();
      items.forEach(it => {
        const name = (it.dataset.name || '').toLowerCase();
        it.style.display = !lower || name.includes(lower) ? '' : 'none';
      });
    }
    const paletteInput = root.querySelector('#palette-input');
    if (paletteInput) paletteInput.addEventListener('input', (e) => filterPalette(e.target.value));

    const items = root.querySelectorAll('#palette-results .palette-item');
    items.forEach(it => {
      it.addEventListener('mouseenter', () => {
        items.forEach(x => x.classList.remove('palette-active'));
        it.classList.add('palette-active');
        it.style.background = 'var(--accent-glow)';
      });
      it.addEventListener('mouseleave', () => { it.style.background = ''; });
    });

    window.__overlay = { open, close };
  }

  // ====== Page transition (between internal links) ======
  function initPageTransition() {
    if (REDUCED_MOTION) return;
    const layer = document.createElement('div');
    layer.className = 'page-transition';
    document.body.appendChild(layer);

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href) return;
      // Internal page navigation only
      const isInternal = !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto:') && !link.target;
      if (!isInternal) return;
      // Same page anchor
      if (href === '' || href.startsWith('#')) return;
      // Same path = no transition
      const current = (location.pathname.split('/').pop() || 'index.html');
      if (href === current) return;

      e.preventDefault();
      layer.classList.add('is-leaving');
      setTimeout(() => { window.location.href = href; }, 320);
    });
  }

  // ====== Init all ======
  function init() {
    setYear();
    initTheme();
    initNavGlass();
    initActiveNav();
    initReveal();
    initWordStagger();
    initCursor();
    initParallax();
    initCounters();
    initNarrative();
    initHScroll();
    initCardGlow();
    initHeroDrift();
    initDemoTabs();
    initBillingToggle();
    initRoomNav();
    initTilt();
    initOverlay();
    initPageTransition();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
