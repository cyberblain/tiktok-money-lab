(() => {
  const doc = document;
  const header = doc.getElementById('siteHeader');
  const setHeader = () => header && header.classList.toggle('scrolled', window.scrollY > 18);
  setHeader();
  window.addEventListener('scroll', setHeader, {passive:true});

  const revealEls = doc.querySelectorAll('.reveal');
  const timeline = doc.getElementById('planTimeline');
  const stats = doc.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseInt(el.dataset.count, 10);
    const start = performance.now();
    const dur = 1200;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick); else el.textContent = String(target);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, {threshold:0.13, rootMargin:'0px 0px -6% 0px'});
    revealEls.forEach((el) => revealObs.observe(el));

    if (timeline) {
      const timelineObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            timelineObs.unobserve(entry.target);
          }
        });
      }, {threshold:0.35});
      timelineObs.observe(timeline);
    }

    const statObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statObs.unobserve(entry.target);
        }
      });
    }, {threshold:0.65});
    stats.forEach((el) => statObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    stats.forEach(animateCount);
    if (timeline) timeline.classList.add('in-view');
  }

  const glow = doc.querySelector('.cursor-glow');
  const finePointer = window.matchMedia && window.matchMedia('(pointer:fine)').matches;
  if (finePointer && glow) {
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      doc.documentElement.style.setProperty('--mx', tx + 'px');
      doc.documentElement.style.setProperty('--my', ty + 'px');
    }, {passive:true});
    const loop = () => {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.left = gx + 'px'; glow.style.top = gy + 'px';
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  const visual = doc.querySelector('.hero-visual');
  const stage = doc.querySelector('.book-stage');
  if (visual && stage && finePointer) {
    visual.addEventListener('pointermove', (e) => {
      const r = visual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      stage.style.transform = 'translate3d(' + (x * 13).toFixed(2) + 'px,' + (y * 9).toFixed(2) + 'px,0)';
    });
    visual.addEventListener('pointerleave', () => { stage.style.transform = 'translate3d(0,0,0)'; });
  }

  const toast = doc.getElementById('orderToast');
  let toastTimer;
  doc.querySelectorAll('a[href*="wa.me"]').forEach((link) => {
    link.addEventListener('click', () => {
      if (!toast) return;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    });
  });
})();
