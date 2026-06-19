/* =====================================================
   VITonomous — Main Script
   Scroll reveals, 3D tilt, particle canvas, navbar
   ===================================================== */

'use strict';

/* ── Utility ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* =====================================================
   1. NAVBAR — scroll shrink + mobile toggle
   ===================================================== */
/* ── NAVBAR — scroll shrink + mobile toggle ── */
(function initNavbar() {
  const wrap = $('.navbar-wrap');
  const toggle = $('.nav-toggle');
  const mobile = $('.nav-mobile');
  if (!wrap) return;

  let lastY = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 60) {
      wrap.style.paddingTop   = '8px';
      wrap.style.paddingBottom = '8px';
    } else {
      wrap.style.paddingTop   = '14px';
      wrap.style.paddingBottom = '14px';
    }
    lastY = y;
  }, { passive: true });

  if (toggle && mobile) {
    toggle.addEventListener('click', () => {
      const open = mobile.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      // Animate hamburger → X
      const spans = $$('span', toggle);
      if (open) {
        spans[0].style.transform = 'translateY(7px) rotate(45deg)';
        spans[1].style.opacity   = '0';
        spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
        // Overflow hide on body to prevent scroll
        document.body.style.overflow = 'hidden';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        document.body.style.overflow = '';
      }
    });

    // Close on link click
    $$('a', mobile).forEach(a => a.addEventListener('click', () => {
      mobile.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      $$('span', toggle).forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      document.body.style.overflow = '';
    }));
  }
})();

/* =====================================================
   2. SCROLL REVEAL — IntersectionObserver
   ===================================================== */
(function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  $$('.reveal').forEach(el => io.observe(el));
})();

/* =====================================================
   3. 3D TILT on cards
   ===================================================== */
(function initTilt() {
  const CARDS = $$('.feature-card, .team-card, .event-card');

  CARDS.forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;   // -0.5 → +0.5
      const y = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform = `perspective(600px) rotateY(${x * 14}deg) rotateX(${-y * 10}deg) translateY(-8px) scale(1.02)`;
      card.style.transition = 'transform 0.08s linear';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
    });
  });
})();

/* =====================================================
   4. PARTICLE CANVAS — hero background particles
   ===================================================== */
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  let W, H, particles = [], animId;

  const PARTICLE_COUNT = 80;
  const CONNECT_DIST   = 140;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(init = false) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 10;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = -(Math.random() * 0.4 + 0.15);
      this.r  = Math.random() * 1.8 + 0.6;
      this.alpha = Math.random() * 0.5 + 0.2;
      this.hue = Math.random() < 0.5
        ? `${Math.round(260 + Math.random() * 30)}, 70%`   // purple
        : `${Math.round(185 + Math.random() * 20)}, 70%`;  // cyan
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y < -10) this.reset();
      if (this.x < -10) this.x = W + 10;
      if (this.x > W + 10) this.x = -10;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, ${this.alpha * 80}%)`;
      ctx.fill();
    }
  }

  function init() {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.hypot(dx, dy);
        if (d < CONNECT_DIST) {
          const alpha = (1 - d / CONNECT_DIST) * 0.18;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(loop);
  }

  init();
  loop();

  window.addEventListener('resize', () => { resize(); }, { passive: true });
})();

/* =====================================================
   5. TYPING / TEXT CYCLE — hero subtitle cycling
   ===================================================== */
(function initTextCycle() {
  const el = document.getElementById('hero-cycle-text');
  if (!el) return;

  const phrases = [
    'Building Tomorrow\'s Autonomous Systems.',
    'VIT Bhopal\'s Students.',
    'Where Engineering Meets Ambition.',
    'Competing. Creating. Conquering.'
  ];

  let idx = 0, charIdx = 0, deleting = false;
  const SPEED_TYPE = 55, SPEED_DEL = 28, PAUSE = 2200;

  function tick() {
    const current = phrases[idx];
    if (!deleting) {
      el.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(tick, PAUSE);
        return;
      }
    } else {
      el.textContent = current.slice(0, --charIdx);
      if (charIdx === 0) {
        deleting = false;
        idx = (idx + 1) % phrases.length;
      }
    }
    setTimeout(tick, deleting ? SPEED_DEL : SPEED_TYPE);
  }

  tick();
})();

/* =====================================================
   6. COUNTER ANIMATION — stat numbers
   ===================================================== */
(function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const dur    = 1800;
      const start  = performance.now();

      function step(now) {
        const t = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - t, 3); // ease-out cubic
        el.textContent = Math.round(ease * target) + suffix;
        if (t < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => io.observe(el));
})();

/* =====================================================
   7. SMOOTH SCROLL for anchor links
   ===================================================== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* =====================================================
   8. CONTACT FORM
   ===================================================== */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const btn      = form.querySelector('.form-submit');
  const feedback = document.getElementById('form-feedback');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name    = form.querySelector('#name')?.value.trim();
    const email   = form.querySelector('#email')?.value.trim();
    const subject = form.querySelector('#subject')?.value.trim();
    const message = form.querySelector('#message')?.value.trim();

    // Basic validation
    if (!name || !email || !subject || !message) {
      showFeedback('Please fill in all required fields.', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFeedback('Please enter a valid email address.', 'error');
      return;
    }

    btn.disabled = true;
    btn.querySelector('span').textContent = 'Sending…';

    // Simulate send (replace with real endpoint)
    await new Promise(r => setTimeout(r, 1600));

    btn.disabled = false;
    btn.querySelector('span').textContent = 'Send Message';
    showFeedback('Message sent! We typically respond within 1–2 business days.', 'success');
    form.reset();
  });

  function showFeedback(msg, type) {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.className   = `form-feedback form-feedback--${type}`;
    feedback.style.display = 'block';
    setTimeout(() => { feedback.style.display = 'none'; }, 5000);
  }

  // File input label
  const fileInput = form.querySelector('input[type="file"]');
  const fileLabel = form.querySelector('.form-file-label');
  if (fileInput && fileLabel) {
    fileInput.addEventListener('change', () => {
      fileLabel.textContent = fileInput.files.length
        ? fileInput.files[0].name
        : 'Click to attach a file (optional)';
    });
  }
})();

/* =====================================================
   9. ACTIVE NAV LINK — highlight current page
   ===================================================== */
(function setActiveLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a, .nav-mobile a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

/* =====================================================
   10. MAGNETIC BUTTONS — subtle cursor attraction
   ===================================================== */
(function initMagnetic() {
  $$('.hero-cta, .nav-cta, .form-submit').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r  = btn.getBoundingClientRect();
      const cx = r.left + r.width  / 2;
      const cy = r.top  + r.height / 2;
      const dx = (e.clientX - cx) * 0.28;
      const dy = (e.clientY - cy) * 0.28;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform   = '';
      btn.style.transition  = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
    });
  });
})();

/* =====================================================
   11. CURSOR SPOTLIGHT — subtle radial follow
   ===================================================== */
(function initSpotlight() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  hero.addEventListener('mousemove', e => {
    const r = hero.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width)  * 100;
    const y = ((e.clientY - r.top)  / r.height) * 100;
    hero.style.setProperty('--spot-x', `${x}%`);
    hero.style.setProperty('--spot-y', `${y}%`);
  });
})();