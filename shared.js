// ── Shared utilities ─────────────────────────────────────────────────────────

// Pause animation when tab is hidden
let _rafId = null;
function pauseableRAF(fn) {
  function loop() {
    if (!document.hidden) fn();
    _rafId = requestAnimationFrame(loop);
  }
  _rafId = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(_rafId);
}

// Futuristic canvas background (lines + particles)
function initBgCanvas() {
  const canvas = document.createElement('canvas');
  canvas.id = 'bg-canvas';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Grid lines
  const lines = [];
  const LINE_COUNT = 18;
  for (let i = 0; i < LINE_COUNT; i++) {
    lines.push({
      x: Math.random() * 1.4 - 0.2,   // normalized 0-1
      y: Math.random() * 1.4 - 0.2,
      angle: Math.random() * Math.PI * 2,
      speed: 0.00008 + Math.random() * 0.00012,
      length: 0.15 + Math.random() * 0.35,
      opacity: 0.04 + Math.random() * 0.08,
      color: Math.random() > 0.5 ? '192,38,211' : '220,38,38',
      width: 0.5 + Math.random() * 0.8,
    });
  }

  // Particles
  const particles = [];
  const PART_COUNT = 55;
  for (let i = 0; i < PART_COUNT; i++) {
    particles.push({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.0003,
      vy: -0.0001 - Math.random() * 0.0002,
      opacity: 0.15 + Math.random() * 0.5,
      color: Math.random() > 0.4 ? '220,38,38' : '192,38,211',
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Lines
    for (const l of lines) {
      l.x += Math.cos(l.angle) * l.speed;
      l.y += Math.sin(l.angle) * l.speed;
      if (l.x < -0.4 || l.x > 1.4 || l.y < -0.4 || l.y > 1.4) {
        l.x = Math.random(); l.y = Math.random();
      }
      const x1 = l.x * W;
      const y1 = l.y * H;
      const x2 = x1 + Math.cos(l.angle) * l.length * W;
      const y2 = y1 + Math.sin(l.angle) * l.length * H;
      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, `rgba(${l.color},0)`);
      grad.addColorStop(0.5, `rgba(${l.color},${l.opacity})`);
      grad.addColorStop(1, `rgba(${l.color},0)`);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = grad;
      ctx.lineWidth = l.width;
      ctx.stroke();
    }

    // Particles
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      if (p.x < -0.02 || p.x > 1.02) { p.x = Math.random(); }
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.opacity})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
}

// Snow (kept for compatibility but replaced by canvas particles)
function initSnow(count = 0) {
  // No-op — particles handled by canvas
}

// Animated counter
function animateCounter(el, target, duration = 1800) {
  let start = null;
  const from = 0;
  function step(ts) {
    if (!start) start = ts;
    const progress = Math.min((ts - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.floor(eased * target).toLocaleString('fr-FR');
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Intersection observer for scroll animations
function initScrollReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => obs.observe(el));
}

// FAQ accordion
function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    item.querySelector('.faq-q').addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

// Cookie banner
function initCookies() {
  if (localStorage.getItem('cookies_accepted')) return;
  const banner = document.getElementById('cookie-banner');
  if (!banner) return;
  banner.style.display = 'flex';
  document.getElementById('accept-cookies').addEventListener('click', () => {
    localStorage.setItem('cookies_accepted', '1');
    banner.style.display = 'none';
  });
}

// Apply discord links from config
function applyConfig() {
  if (typeof SITE_CONFIG === 'undefined') return;
  document.querySelectorAll('[data-discord]').forEach(el => {
    el.href = SITE_CONFIG.discordUrl;
  });
  document.querySelectorAll('[data-sitename]').forEach(el => {
    el.textContent = SITE_CONFIG.siteName;
  });
}

// Mark current page nav link as active
function initActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.btn-nav[href]').forEach(link => {
    const href = link.getAttribute('href').split('/').pop();
    if (href === page) link.classList.add('active');
  });
}

// Header scroll density: deepen background on scroll
function initHeaderScroll() {
  const hdr = document.querySelector('header');
  if (!hdr) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
      hdr.style.background = 'rgba(4,0,12,0.90)';
    } else {
      hdr.style.background = 'rgba(4,0,12,0.72)';
    }
  }, { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
  initBgCanvas();
  initSnow(0);
  initScrollReveal();
  initFAQ();
  initCookies();
  applyConfig();
  initActiveNav();
  initHeaderScroll();
});
