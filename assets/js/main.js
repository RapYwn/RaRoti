/* =========================================================
   ROTI — Core JS
   Cart engine, product loader, filters, navigation, toast
   ========================================================= */

(function () {
  'use strict';

  // ---------- Product data (shared) ----------
  let PRODUCTS = [];
  const PRODUCTS_URL = 'assets/data/products.json';

  const fetchProducts = async () => {
    try {
      const res = await fetch(PRODUCTS_URL);
      if (!res.ok) throw new Error('Failed to load products');
      PRODUCTS = await res.json();
      window.dispatchEvent(new Event('ROTI:products'));
      return PRODUCTS;
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  // ---------- Formatting ----------
  const fmtIDR = (n) => 'Rp' + Number(n).toLocaleString('id-ID');

  // ---------- Cart (localStorage) ----------
  const CART_KEY = 'roti_cart';
  const getCart = () => {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch { return []; }
  };
  const saveCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  const loadProduct = (id) => PRODUCTS.find((p) => p.id === id);

  const addToCart = (id, qty = 1, variant) => {
    const cart = getCart();
    const product = loadProduct(id);
    if (!product) return;
    const key = variant || product.variant[0] || '';
    const existing = cart.find((i) => i.id === id && i.variant === key);
    if (existing) existing.qty += qty;
    else cart.push({ id, variant: key, qty });
    saveCart(cart);
    updateCartUI();
    showToast(`Ditambahkan ke keranjang: ${product.name}`);
  };

  const changeQty = (id, variant, delta) => {
    let cart = getCart();
    const item = cart.find((i) => i.id === id && i.variant === variant);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((i) => i !== item);
    saveCart(cart);
    updateCartUI();
  };

  const removeItem = (id, variant) => {
    let cart = getCart();
    cart = cart.filter((i) => !(i.id === id && i.variant === variant));
    saveCart(cart);
    updateCartUI();
  };

  // ---------- Cart UI ----------
  const cartCountEl = document.querySelectorAll('.cart-count');
  const cartDrawerEl = document.getElementById('cartDrawer');
  const cartBodyEl = document.getElementById('cartBody');
  const cartTotalEl = document.getElementById('cartTotal');
  const overlayEl = document.getElementById('overlay');

  const renderCart = () => {
    const cart = getCart();
    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    cartCountEl.forEach((el) => {
      el.textContent = totalQty;
      el.classList.toggle('show', totalQty > 0);
    });

    if (!cartBodyEl) return;
    if (!cart.length) {
      cartBodyEl.innerHTML =
        '<div class="cart-empty"><p>Keranjang masih kosong.</p><p style="margin-top:8px">Yuk pilih roti favoritmu!</p></div>';
      if (cartTotalEl) cartTotalEl.textContent = 'Rp0';
      return;
    }

    let total = 0;
    cartBodyEl.innerHTML = cart.map((i) => {
      const p = loadProduct(i.id);
      if (!p) return '';
      const sub = p.price * i.qty;
      total += sub;
      return `
        <div class="cart-item">
          <img class="cart-item__img" src="${imgSrc(p)}" alt="${p.name}" loading="lazy">
          <div class="cart-item__info">
            <div class="cart-item__name">${p.name}</div>
            <div class="cart-item__meta">${i.variant} · ${p.price ? fmtIDR(p.price) : ''}</div>
            <div class="cart-item__row">
              <div class="cart-item__qty">
                <button data-act="dec" data-id="${p.id}" data-var="${i.variant}" aria-label="Kurangi">−</button>
                <span>${i.qty}</span>
                <button data-act="inc" data-id="${p.id}" data-var="${i.variant}" aria-label="Tambah">+</button>
              </div>
              <div class="cart-item__price">${fmtIDR(sub)}</div>
            </div>
            <button class="cart-item__remove" data-act="remove" data-id="${p.id}" data-var="${i.variant}">Hapus</button>
          </div>
        </div>`;
    }).join('');

    if (cartTotalEl) cartTotalEl.textContent = fmtIDR(total);
  };

  // ---------- Product art (self-contained SVG) ----------
  const ART = {
    sourdough: { label: '', shape: 'round', bg: '#E8C9A0', crumb: '#B97A3B' },
    croissant: { label: '', shape: 'crescent', bg: '#F0D9A8', crumb: '#C88A3D' },
    pastry:   { label: '', shape: 'roll', bg: '#E4B884', crumb: '#9A6230' },
    cookies:  { label: '', shape: 'cookie', bg: '#D9A86C', crumb: '#7A5228' },
    cake:     { label: '', shape: 'cake', bg: '#EBC9A6', crumb: '#8A5426' },
  };

  const artKey = (id) => {
    if (id.includes('sourdough') || id.includes('focaccia')) return 'sourdough';
    if (id.includes('croissant')) return 'croissant';
    if (id.includes('cookies')) return 'cookies';
    if (id.includes('cake') || id.includes('banana')) return 'cake';
    return 'pastry';
  };

  const svg = (inner, bg) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">` +
    `<rect width="600" height="600" fill="${bg}"/>` +
    `<g opacity="0.08" fill="#3A2A1E">` +
    `<circle cx="90" cy="90" r="70"/><circle cx="510" cy="120" r="90"/><circle cx="150" cy="520" r="80"/><circle cx="470" cy="470" r="60"/>` +
    `</g>` +
    `<g transform="translate(300 330)">${inner}</g>` +
    `</svg>`;

  const SHAPE = {
    round: `<ellipse cx="0" cy="10" rx="120" ry="60" fill="#B97A3B" opacity="0.4"/>` +
      `<path d="M-110 10 C-120 -70 120 -70 110 10 C120 70 -120 70 -110 10 Z" fill="#D69A55"/>` +
      `<path d="M-40 -50 C-60 -80 60 -80 40 -50" stroke="#F0D9A8" stroke-width="14" fill="none" stroke-linecap="round"/>`,
    crescent: `<path d="M-120 20 C-90 -60 60 -60 90 20 C110 60 40 70 -20 50 C-80 30 -115 40 -120 20 Z" fill="#D69A55"/>` +
      `<path d="M-80 -20 C-50 -55 40 -55 60 -15" stroke="#F0D9A8" stroke-width="12" fill="none" stroke-linecap="round"/>`,
    roll: `<ellipse cx="0" cy="10" rx="130" ry="55" fill="#9A6230" opacity="0.4"/>` +
      `<path d="M-130 10 C-130 -40 130 -40 130 10 C130 50 -130 50 -130 10 Z" fill="#C98A4A"/>` +
      `<path d="M-90 5 L90 5" stroke="#F0D9A8" stroke-width="10" stroke-linecap="round"/>` +
      `<path d="M-70 22 L70 22" stroke="#9A6230" stroke-width="8" stroke-linecap="round"/>`,
    cookie: `<circle r="80" fill="#CC9350"/>` +
      `<circle cx="-30" cy="-20" r="10" fill="#7A5228"/><circle cx="25" cy="-35" r="8" fill="#7A5228"/>` +
      `<circle cx="40" cy="20" r="9" fill="#7A5228"/><circle cx="-15" cy="35" r="7" fill="#7A5228"/>` +
      `<circle cx="-45" cy="25" r="6" fill="#7A5228"/>`,
    cake: `<rect x="-60" y="-10" width="120" height="60" rx="8" fill="#C98A4A"/>` +
      `<path d="M-60 -10 L60 -10 L50 -55 C50 -70 -50 -70 -50 -55 Z" fill="#E0A868"/>` +
      `<rect x="-70" y="45" width="140" height="18" rx="9" fill="#B97A3B"/>`,
  };

  const imgSrc = (p) => {
    const s = ART[artKey(p.id)] || ART.pastry;
    const svgStr = svg(SHAPE[s.shape], s.bg);
    return 'data:image/svg+xml,' + encodeURIComponent(svgStr);
  };

  const updateCartUI = renderCart;

  const openCart = () => {
    renderCart();
    cartDrawerEl.classList.add('open');
    overlayEl.classList.add('show');
    document.body.style.overflow = 'hidden';
  };
  const closeCart = () => {
    if (cartDrawerEl) cartDrawerEl.classList.remove('open');
    if (overlayEl) overlayEl.classList.remove('show');
    document.body.style.overflow = '';
  };

  // Delegated click handler for cart body
  if (cartBodyEl) {
    cartBodyEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const { act, id, var: variant } = btn.dataset;
      if (act === 'inc') changeQty(id, variant, 1);
      else if (act === 'dec') changeQty(id, variant, -1);
      else if (act === 'remove') removeItem(id, variant);
    });
  }

  // ---------- Toast ----------
  const toastEl = document.getElementById('toast');
  let toastTimer;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  };

  // ---------- Mobile menu ----------
  const mobileMenu = document.getElementById('mobileMenu');
  const navToggle = document.getElementById('navToggle');
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
  }
  document.querySelectorAll('[data-close-menu]').forEach((el) => {
    el.addEventListener('click', () => mobileMenu.classList.remove('open'));
  });

  // ---------- Header scroll shadow ----------
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ---------- Global cart controls ----------
  document.querySelectorAll('[data-cart-open]').forEach((el) => {
    el.addEventListener('click', openCart);
  });
  document.querySelectorAll('[data-cart-close]').forEach((el) => {
    el.addEventListener('click', closeCart);
  });
  if (overlayEl) overlayEl.addEventListener('click', closeCart);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeCart(); if (mobileMenu) mobileMenu.classList.remove('open'); }
  });

  // ---------- Expose for per-page logic ----------
  window.ROTI = {
    PRODUCTS,
    fetchProducts,
    loadProduct,
    addToCart,
    changeQty,
    removeItem,
    renderCart,
    openCart,
    closeCart,
    showToast,
    fmtIDR,
    getCart,
    imgSrc,
  };

  // Init cart count on every page
  renderCart();

  // Re-render cart once products are available (so saved items resolve).
  window.addEventListener('ROTI:products', () => renderCart());
})();
