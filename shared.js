// ── Shared utilities ─────────────────────────────────────────────────────────

// Futuristic canvas - nodes connected by lines (like Onyx style)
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

  const NODE_COUNT = 70;
  const nodes = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() > 0.85 ? 2.5 : 1,
      bright: Math.random() > 0.85,
    });
  }

  const MAX_DIST = 180;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < -50) n.x = W + 50;
      if (n.x > W+50) n.x = -50;
      if (n.y < -50) n.y = H + 50;
      if (n.y > H+50) n.y = -50;
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i+1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist/MAX_DIST) * 0.35;
          const useRed = (i + j) % 3 === 0;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = useRed ? `rgba(220,38,38,${alpha})` : `rgba(168,85,247,${alpha})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
    }
    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI*2);
      if (n.bright) {
        ctx.fillStyle = 'rgba(220,38,38,1)';
        ctx.shadowColor = 'rgba(220,38,38,1)';
        ctx.shadowBlur = 10;
      } else {
        ctx.fillStyle = 'rgba(200,180,255,0.55)';
        ctx.shadowBlur = 0;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    requestAnimationFrame(draw);
  }
  draw();
}

function initSnow(count = 0) {}

// Animated counter
function animateCounter(el, target, duration = 1800) {
  let start = null;
  function step(ts) {
    if (!start) start = ts;
    const progress = Math.min((ts - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString('fr-FR');
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Scroll reveal
function initScrollReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); }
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
  document.querySelectorAll('[data-discord]').forEach(el => { el.href = SITE_CONFIG.discordUrl; });
  document.querySelectorAll('[data-sitename]').forEach(el => { el.textContent = SITE_CONFIG.siteName; });
}

// Active nav
function initActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.btn-nav[href]').forEach(link => {
    const href = link.getAttribute('href').split('/').pop();
    if (href === page) link.classList.add('active');
  });
}

// Header scroll
function initHeaderScroll() {
  const hdr = document.querySelector('header');
  if (!hdr) return;
  window.addEventListener('scroll', () => {
    hdr.style.background = window.scrollY > 10 ? 'rgba(4,0,12,0.92)' : 'rgba(4,0,12,0.72)';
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
