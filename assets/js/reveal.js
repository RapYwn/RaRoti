/* ==========================================================================
   RaRoti. — Scroll Reveal Engine
   IntersectionObserver-driven reveals with reduced-motion & safety fallback
   ========================================================================== */

(function () {
  'use strict';

  const SELECTOR = '[data-reveal], [data-reveal-group]';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let observer = null;

  const revealAll = () => {
    document.querySelectorAll(SELECTOR).forEach((el) => {
      el.classList.add('revealed');
    });
  };

  if (!prefersReduced && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -28px 0px' }
    );
  }

  function observe() {
    if (prefersReduced || !observer) {
      revealAll();
      return;
    }

    document.querySelectorAll(SELECTOR).forEach((el) => {
      if (el.classList.contains('revealed')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.98) {
        el.classList.add('revealed');
        observer.unobserve(el);
      } else {
        observer.observe(el);
      }
    });
  }

  window.__revealObserve = observe;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observe);
  } else {
    observe();
  }

  // Safety fallback: reveal elements in viewport after fonts/images settle
  setTimeout(observe, 900);
})();
