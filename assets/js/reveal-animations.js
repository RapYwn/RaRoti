/* =========================================================
   ROTI — Scroll Reveal Engine
   ========================================================= */

(function () {
  'use strict';

  // Respect reduced-motion preference.
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let observer = null;

  if (!prefersReduced) {
    observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target); // reveal once
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
  }

  // Observe all currently-unrevealed markups. Exposed so dynamically
  // rendered content (product grids, filters) can be re-observed.
  function observe() {
    if (!observer) return;
    document
      .querySelectorAll('[data-reveal]:not(.revealed), [data-reveal-group]:not(.revealed)')
      .forEach((el) => observer.observe(el));
  }

  window.__revealObserve = observe;
  observe();
})();
