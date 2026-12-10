/* ==========================================================================
   RaRoti. — Core Application Runtime
   Theme, products cache, cart drawer, navigation, transitions, toast
   ========================================================================== */

(function () {
  'use strict';

  const CART_KEY = 'roti_cart';
  const THEME_KEY = 'theme';
  const PRODUCTS_URL = 'assets/data/products.json';

  let productsCache = null;
  let productsPromise = null;

  // ---------- Utilities ----------
  const fmtIDR = (amount) => 'Rp' + Number(amount || 0).toLocaleString('id-ID');

  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const FALLBACK_IMG =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">' +
        '<rect width="600" height="800" fill="#221A15"/>' +
        '<text x="50%" y="50%" fill="#D6A058" font-family="Georgia,serif" font-size="28" text-anchor="middle" dominant-baseline="middle">RaRoti.</text>' +
      '</svg>'
    );

  const imgSrc = (product) => (product && product.image ? product.image : FALLBACK_IMG);

  // ---------- Products (Singleton Cached Fetch) ----------
  const fetchProducts = () => {
    if (productsCache) return Promise.resolve(productsCache);
    if (productsPromise) return productsPromise;

    productsPromise = fetch(PRODUCTS_URL)
      .then((res) => {
        if (!res.ok) throw new Error('Gagal memuat katalog produk');
        return res.json();
      })
      .then((list) => {
        productsCache = Array.isArray(list) ? list : [];
        window.ROTI.PRODUCTS = productsCache;
        pruneInvalidCartItems();
        renderCart();
        window.dispatchEvent(new CustomEvent('ROTI:products', { detail: productsCache }));
        return productsCache;
      })
      .catch((err) => {
        console.error(err);
        productsPromise = null;
        return [];
      });

    return productsPromise;
  };

  const getProductById = (id) =>
    (productsCache || []).find((item) => item.id === id) || null;

  // ---------- Cart Engine (localStorage) ----------
  const getCart = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveCart = (cart) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent('ROTI:cart', { detail: cart }));
  };

  const pruneInvalidCartItems = () => {
    if (!productsCache) return;
    const validIds = new Set(productsCache.map((p) => p.id));
    const current = getCart();
    const cleaned = current.filter((item) => item && validIds.has(item.id) && item.qty > 0);
    if (cleaned.length !== current.length) {
      saveCart(cleaned);
    }
  };

  const bumpCartBadge = () => {
    document.querySelectorAll('.cart-count').forEach((badge) => {
      badge.classList.remove('is-bumping');
      void badge.offsetWidth;
      badge.classList.add('is-bumping');
      setTimeout(() => badge.classList.remove('is-bumping'), 260);
    });
  };

  const addToCart = (id, qty = 1, variant) => {
    const product = getProductById(id);
    if (!product) return false;

    const cart = getCart();
    const chosenVariant = variant || (product.variant && product.variant[0]) || 'Original';
    const existing = cart.find((item) => item.id === id && item.variant === chosenVariant);

    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ id, variant: chosenVariant, qty });
    }

    saveCart(cart);
    renderCart();
    bumpCartBadge();
    showToast(`${product.name} ditambahkan ke keranjang`);
    return true;
  };

  const changeQty = (id, variant, delta) => {
    let cart = getCart();
    const target = cart.find((item) => item.id === id && item.variant === variant);
    if (!target) return;

    target.qty += delta;
    if (target.qty <= 0) {
      cart = cart.filter((item) => item !== target);
    }

    saveCart(cart);
    renderCart();
  };

  const removeItem = (id, variant) => {
    const cart = getCart().filter((item) => !(item.id === id && item.variant === variant));
    saveCart(cart);
    renderCart();
  };

  const clearCart = () => {
    saveCart([]);
    renderCart();
  };

  // ---------- Cart Drawer UI ----------
  const cartDrawerEl = document.getElementById('cartDrawer');
  const cartBodyEl = document.getElementById('cartBody');
  const cartTotalEl = document.getElementById('cartTotal');
  const overlayEl = document.getElementById('overlay');

  const renderCart = () => {
    const cart = getCart();
    const totalQty = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);

    document.querySelectorAll('.cart-count').forEach((el) => {
      el.textContent = totalQty;
      el.classList.toggle('show', totalQty > 0);
    });

    if (!cartBodyEl) return;

    if (!cart.length) {
      cartBodyEl.innerHTML =
        '<div class="cart-empty">' +
          '<p>Keranjang belanja masih kosong.</p>' +
          '<a href="menu.html" class="btn btn--outline">Jelajahi Menu</a>' +
        '</div>';
      if (cartTotalEl) cartTotalEl.textContent = 'Rp0';
      return;
    }

    if (!productsCache) {
      cartBodyEl.innerHTML = '<div class="cart-empty"><p>Memuat daftar roti...</p></div>';
      return;
    }

    let total = 0;
    const html = cart
      .map((item) => {
        const product = getProductById(item.id);
        if (!product) return '';
        const subtotal = product.price * item.qty;
        total += subtotal;
        const safeId = escapeHtml(product.id);
        const safeVar = escapeHtml(item.variant);
        const safeName = escapeHtml(product.name);

        return `
          <div class="cart-item">
            <img class="cart-item__img" src="${escapeHtml(imgSrc(product))}" alt="${safeName}" loading="lazy">
            <div class="cart-item__info">
              <div class="cart-item__name">${safeName}</div>
              <div class="cart-item__meta">${safeVar} &middot; ${fmtIDR(product.price)}</div>
              <div class="cart-item__row">
                <div class="cart-item__qty">
                  <button type="button" data-cart-act="dec" data-id="${safeId}" data-var="${safeVar}" aria-label="Kurangi jumlah ${safeName}">&minus;</button>
                  <span>${item.qty}</span>
                  <button type="button" data-cart-act="inc" data-id="${safeId}" data-var="${safeVar}" aria-label="Tambah jumlah ${safeName}">+</button>
                </div>
                <div class="cart-item__price">${fmtIDR(subtotal)}</div>
              </div>
              <button type="button" class="cart-item__remove" data-cart-act="remove" data-id="${safeId}" data-var="${safeVar}">Hapus</button>
            </div>
          </div>`;
      })
      .join('');

    cartBodyEl.innerHTML = html;
    if (cartTotalEl) cartTotalEl.textContent = fmtIDR(total);
  };

  let lastFocusedTrigger = null;

  const openCart = () => {
    if (!cartDrawerEl) return;
    lastFocusedTrigger = document.activeElement;
    renderCart();
    cartDrawerEl.classList.add('open');
    cartDrawerEl.setAttribute('aria-hidden', 'false');
    if (overlayEl) overlayEl.classList.add('show');
    document.body.style.overflow = 'hidden';

    const closeBtn = cartDrawerEl.querySelector('[data-cart-close]');
    if (closeBtn) closeBtn.focus();
  };

  const closeCart = () => {
    if (!cartDrawerEl) return;
    cartDrawerEl.classList.remove('open');
    cartDrawerEl.setAttribute('aria-hidden', 'true');
    if (overlayEl) overlayEl.classList.remove('show');
    document.body.style.overflow = '';
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  };

  if (cartBodyEl) {
    cartBodyEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cart-act]');
      if (!btn) return;
      const { cartAct, id, var: variant } = btn.dataset;
      if (cartAct === 'inc') changeQty(id, variant, 1);
      else if (cartAct === 'dec') changeQty(id, variant, -1);
      else if (cartAct === 'remove') removeItem(id, variant);
    });
  }

  // ---------- Reusable Product Card Renderer ----------
  const renderProductCard = (product, options = {}) => {
    const { featured = false, showQuickAdd = true } = options;
    const badgeClass = product.badge === 'New' ? 'product-card__badge--new' : '';
    const cardClass = featured ? 'product-card product-card--featured' : 'product-card';
    const safeId = escapeHtml(product.id);
    const safeName = escapeHtml(product.name);
    const safeCat = escapeHtml(product.category);
    const safeNote = escapeHtml(product.bakingNote || '');
    const safeWeight = escapeHtml(product.weight || '');

    return `
      <a class="${cardClass}" href="product.html?id=${encodeURIComponent(product.id)}">
        <div class="product-card__media">
          <img src="${escapeHtml(imgSrc(product))}" alt="${safeName}" loading="lazy">
          ${product.badge ? `<span class="product-card__badge ${badgeClass}">${escapeHtml(product.badge)}</span>` : ''}
          ${
            showQuickAdd
              ? `<button type="button" class="product-card__quick" data-add-cart="${safeId}" aria-label="Tambah ${safeName} ke keranjang">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M6 6L5 3H2"/>
                  </svg>
                </button>`
              : ''
          }
        </div>
        <div class="product-card__body">
          <div class="product-card__cat">${safeCat}</div>
          <h3 class="product-card__name">${safeName}</h3>
          ${safeNote ? `<p class="product-card__note">${safeNote}</p>` : ''}
          <div class="product-card__foot">
            <span class="product-card__price">${fmtIDR(product.price)}</span>
            ${safeWeight ? `<span class="product-card__weight">${safeWeight}</span>` : ''}
          </div>
        </div>
      </a>`;
  };

  // Global delegated handler for quick-add buttons on product cards
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add-cart]');
    if (!addBtn) return;
    e.preventDefault();
    e.stopPropagation();
    addToCart(addBtn.dataset.addCart, 1);
  });

  // Image error fallback without inline attributes
  document.addEventListener(
    'error',
    (e) => {
      const target = e.target;
      if (target && target.tagName === 'IMG' && !target.dataset.fallbackApplied) {
        target.dataset.fallbackApplied = '1';
        target.src = FALLBACK_IMG;
      }
    },
    true
  );

  // ---------- Toast ----------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  };

  // ---------- Theme Controller ----------
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    });
  };

  const initTheme = () => {
    const saved = localStorage.getItem(THEME_KEY);
    const preferred =
      saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(preferred);

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    });
  };

  // ---------- Header Elevation (IntersectionObserver Sentinel) ----------
  const initHeaderObserver = () => {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const sentinel = document.createElement('div');
    sentinel.className = 'nav-sentinel';
    sentinel.setAttribute('aria-hidden', 'true');
    document.body.prepend(sentinel);

    const observer = new IntersectionObserver(
      ([entry]) => {
        header.classList.toggle('is-scrolled', !entry.isIntersecting);
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
  };

  // ---------- Mobile Menu ----------
  const mobileMenuEl = document.getElementById('mobileMenu');
  const navToggleEl = document.getElementById('navToggle');

  const openMobileMenu = () => {
    if (!mobileMenuEl) return;
    mobileMenuEl.classList.add('open');
    mobileMenuEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeMobileMenu = () => {
    if (!mobileMenuEl) return;
    mobileMenuEl.classList.remove('open');
    mobileMenuEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (navToggleEl) {
    navToggleEl.addEventListener('click', openMobileMenu);
  }

  document.querySelectorAll('[data-close-menu]').forEach((el) => {
    el.addEventListener('click', closeMobileMenu);
  });

  if (mobileMenuEl) {
    mobileMenuEl.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    const desktopMedia = window.matchMedia('(min-width: 821px)');
    const onDesktopChange = (e) => {
      if (e.matches) closeMobileMenu();
    };
    if (desktopMedia.addEventListener) {
      desktopMedia.addEventListener('change', onDesktopChange);
    }
  }

  // ---------- Global Cart Triggers & Escape Key ----------
  document.querySelectorAll('[data-cart-open]').forEach((el) => {
    el.addEventListener('click', openCart);
  });

  document.querySelectorAll('[data-cart-close]').forEach((el) => {
    el.addEventListener('click', closeCart);
  });

  if (overlayEl) {
    overlayEl.addEventListener('click', closeCart);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      closeMobileMenu();
    }
  });

  // ---------- Newsletter Form (Global) ----------
  const newsForm = document.getElementById('newsForm');
  if (newsForm) {
    newsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Terima kasih! Email kamu terdaftar untuk kabar oven terbaru.');
      newsForm.reset();
    });
  }

  // ---------- Page Transitions (Two-Phase Curtain + Prefetch) ----------
  const NAV_FLAG = 'raroti_nav';

  const normalizePath = (pathname) => {
    const clean = (pathname || '/').replace(/\/index\.html$/i, '/');
    return clean || '/';
  };

  const initLinkPrefetch = () => {
    const prefetched = new Set();

    const maybePrefetch = (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!link) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;

      const rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (
        normalizePath(url.pathname) === normalizePath(window.location.pathname) &&
        url.search === window.location.search
      ) {
        return;
      }

      const key = url.pathname + url.search;
      if (prefetched.has(key)) return;
      prefetched.add(key);

      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.as = 'document';
      hint.href = url.href;
      document.head.appendChild(hint);
    };

    document.addEventListener('pointerover', maybePrefetch, { passive: true });
    document.addEventListener('touchstart', maybePrefetch, { passive: true });
  };

  const initPageTransitions = () => {
    const root = document.documentElement;
    const curtain = document.getElementById('pageCurtain');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isNavigating = false;
    let leaveTimer = null;
    let holdTimer = null;
    let unveilTimer = null;
    let failsafeTimer = null;

    const clearStates = () => {
      isNavigating = false;
      clearTimeout(leaveTimer);
      clearTimeout(holdTimer);
      clearTimeout(unveilTimer);
      clearTimeout(failsafeTimer);
      root.classList.remove('is-leaving', 'is-entering', 'is-unveiling');
    };

    // Arrival unveil when arriving from an internal link
    if (root.classList.contains('is-entering')) {
      if (!curtain || reducedMotion) {
        root.classList.remove('is-entering');
      } else {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            holdTimer = setTimeout(() => {
              root.classList.remove('is-entering');
              root.classList.add('is-unveiling');
              unveilTimer = setTimeout(() => {
                root.classList.remove('is-unveiling');
              }, 1300);
            }, 100);
          });
        });
        failsafeTimer = setTimeout(() => {
          root.classList.remove('is-entering', 'is-unveiling');
        }, 2000);
      }
    }

    // Reset clean state on bfcache restore (Back / Forward)
    window.addEventListener('pageshow', clearStates);

    if (!curtain || reducedMotion) return;

    document.addEventListener('click', (e) => {
      if (
        isNavigating ||
        e.defaultPrevented ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      ) {
        return;
      }

      const link = e.target.closest('a[href]');
      if (!link) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;

      const rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      const targetUrl = new URL(link.href, window.location.href);
      if (targetUrl.origin !== window.location.origin) return;
      if (
        normalizePath(targetUrl.pathname) === normalizePath(window.location.pathname) &&
        targetUrl.search === window.location.search
      ) {
        return;
      }

      e.preventDefault();
      isNavigating = true;
      closeCart();
      closeMobileMenu();

      try {
        sessionStorage.setItem(NAV_FLAG, '1');
      } catch {
        // Ignore storage restrictions
      }

      root.classList.remove('is-entering', 'is-unveiling');
      root.classList.add('is-leaving');

      leaveTimer = setTimeout(() => {
        window.location.href = targetUrl.href;
      }, 740);
    });
  };

  // ---------- Public API ----------
  window.ROTI = {
    PRODUCTS: [],
    fetchProducts,
    getProductById,
    addToCart,
    changeQty,
    removeItem,
    clearCart,
    getCart,
    renderCart,
    openCart,
    closeCart,
    showToast,
    fmtIDR,
    imgSrc,
    escapeHtml,
    renderProductCard,
  };

  // ---------- Boot ----------
  initTheme();
  initHeaderObserver();
  initLinkPrefetch();
  initPageTransitions();
  renderCart();
  fetchProducts();
})();
