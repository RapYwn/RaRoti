/* ==========================================================================
   RaRoti. — Per-Page Controllers
   Dispatched via <body data-page="home|menu|product|about|contact">
   ========================================================================== */

(function () {
  'use strict';

  const ROTI = window.ROTI;
  if (!ROTI) return;

  const page = document.body.dataset.page;

  // ---------- Home: Asymmetric Signature Collection ----------
  function initHome() {
    const grid = document.getElementById('featuredGrid');
    if (!grid) return;

    ROTI.fetchProducts().then((products) => {
      const signature = products.filter((p) => p.featured).slice(0, 5);
      const list = signature.length ? signature : products.slice(0, 5);

      grid.innerHTML = list
        .map((product, index) =>
          ROTI.renderProductCard(product, { featured: index === 0, showQuickAdd: true })
        )
        .join('');

      if (window.__revealObserve) window.__revealObserve();
    });
  }

  // ---------- Menu: Category Filter Bar + Gliding Pill + Hash Sync ----------
  function initMenu() {
    const grid = document.getElementById('menuGrid');
    const emptyEl = document.getElementById('menuEmpty');
    const filtersEl = document.getElementById('filters');
    const countEl = document.getElementById('menuCount');
    if (!grid || !filtersEl) return;

    let allProducts = [];
    let currentCategory = 'all';

    // Create gliding pill indicator
    const indicator = document.createElement('span');
    indicator.className = 'filter-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    filtersEl.prepend(indicator);
    filtersEl.classList.add('has-indicator');

    const moveIndicator = () => {
      const activeChip = filtersEl.querySelector('.filter-chip.active');
      if (!activeChip) {
        indicator.style.opacity = '0';
        return;
      }
      indicator.style.opacity = '1';
      indicator.style.width = activeChip.offsetWidth + 'px';
      indicator.style.height = activeChip.offsetHeight + 'px';
      indicator.style.transform = `translate3d(${activeChip.offsetLeft}px, ${activeChip.offsetTop}px, 0)`;
    };

    const setActiveChip = (categoryKey) => {
      const chips = Array.from(filtersEl.querySelectorAll('.filter-chip'));
      const matched = chips.find(
        (c) => (c.dataset.filter || '').toLowerCase() === String(categoryKey).toLowerCase()
      );
      const targetChip = matched || chips[0];
      if (!targetChip) return;

      chips.forEach((c) => {
        const isActive = c === targetChip;
        c.classList.toggle('active', isActive);
        c.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      currentCategory = targetChip.dataset.filter || 'all';
      if (filtersEl.scrollWidth > filtersEl.clientWidth) {
        targetChip.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      }
      moveIndicator();
    };

    const render = () => {
      const list =
        currentCategory === 'all'
          ? allProducts
          : allProducts.filter((p) => p.category === currentCategory);

      grid.innerHTML = list
        .map((product) => ROTI.renderProductCard(product, { featured: false, showQuickAdd: true }))
        .join('');

      if (emptyEl) emptyEl.style.display = list.length ? 'none' : 'block';
      if (countEl) countEl.textContent = `Menampilkan ${list.length} roti`;

      grid.classList.remove('revealed');
      if (window.__revealObserve) {
        requestAnimationFrame(() => window.__revealObserve());
      }
    };

    filtersEl.addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      setActiveChip(chip.dataset.filter);
      render();
    });

    const syncFromHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1)).trim();
      if (hash) {
        setActiveChip(hash);
      } else {
        setActiveChip('all');
      }
      if (allProducts.length) render();
    };

    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('resize', moveIndicator);
    if ('ResizeObserver' in window) {
      new ResizeObserver(moveIndicator).observe(filtersEl);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(moveIndicator);
    }

    syncFromHash();

    ROTI.fetchProducts().then((products) => {
      allProducts = products;
      render();
      requestAnimationFrame(moveIndicator);
    });
  }

  // ---------- Product Detail ----------
  function initProduct() {
    const root = document.getElementById('pdRoot');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    ROTI.fetchProducts().then((products) => {
      const product = ROTI.getProductById(id) || (id ? null : products[0]);

      if (!product) {
        root.innerHTML =
          '<div class="menu-empty">' +
            '<p>Produk tidak ditemukan atau sudah tidak tersedia.</p>' +
            '<p style="margin-top:1rem"><a href="menu.html" class="btn btn--primary">Kembali ke Menu</a></p>' +
          '</div>';
        const relatedWrap = document.getElementById('relatedWrap');
        if (relatedWrap) relatedWrap.style.display = 'none';
        return;
      }

      const crumbName = document.getElementById('crumbName');
      const pdTitle = document.getElementById('pdTitle');
      if (crumbName) crumbName.textContent = product.name;
      if (pdTitle) pdTitle.textContent = product.name;
      document.title = `${product.name} — RaRoti.`;

      const variants = product.variant && product.variant.length ? product.variant : ['Original'];
      let activeVar = variants[0];
      let qty = 1;

      const safeName = ROTI.escapeHtml(product.name);
      const safeCat = ROTI.escapeHtml(product.category);
      const safeBadge = product.badge ? ` &middot; ${ROTI.escapeHtml(product.badge)}` : '';
      const safeDesc = ROTI.escapeHtml(product.desc);
      const safeWeight = ROTI.escapeHtml(product.weight || '-');
      const safeIngredients = ROTI.escapeHtml((product.ingredients || []).join(', '));

      root.innerHTML = `
        <div class="pd">
          <div class="pd__media" data-reveal="media">
            <img src="${ROTI.escapeHtml(ROTI.imgSrc(product))}" alt="${safeName}">
          </div>
          <div class="pd__info" data-reveal="up">
            <div class="pd__cat">${safeCat}${safeBadge}</div>
            <h2 class="pd__name">${safeName}</h2>
            <div class="pd__price tabular-nums">${ROTI.fmtIDR(product.price)}</div>
            <p class="pd__desc">${safeDesc}</p>

            ${
              variants.length > 1
                ? `<span class="pd__label">Pilihan Varian</span>
                   <div class="pd__variants" id="variants">
                     ${variants
                       .map(
                         (v) =>
                           `<button type="button" class="variant-chip ${
                             v === activeVar ? 'active' : ''
                           }" data-v="${ROTI.escapeHtml(v)}">${ROTI.escapeHtml(v)}</button>`
                       )
                       .join('')}
                   </div>`
                : ''
            }

            <span class="pd__label">Jumlah</span>
            <div class="pd__actions">
              <div class="pd__qty">
                <button type="button" id="qtyMinus" aria-label="Kurangi jumlah">&minus;</button>
                <b id="qtyVal">${qty}</b>
                <button type="button" id="qtyPlus" aria-label="Tambah jumlah">+</button>
              </div>
              <button type="button" class="btn btn--primary" id="addToCartBtn">
                Tambah ke Keranjang &middot; ${ROTI.fmtIDR(product.price * qty)}
              </button>
            </div>

            <ul class="pd__meta">
              <li><span>Berat bersih</span><b>${safeWeight}</b></li>
              <li><span>Kategori</span><b>${safeCat}</b></li>
              <li><span>Komposisi</span><b>${safeIngredients}</b></li>
              ${
                product.bakingNote
                  ? `<li><span>Catatan oven</span><b>${ROTI.escapeHtml(product.bakingNote)}</b></li>`
                  : ''
              }
            </ul>
          </div>
        </div>`;

      const qtyValEl = document.getElementById('qtyVal');
      const addBtnEl = document.getElementById('addToCartBtn');
      const variantsEl = document.getElementById('variants');

      const syncButton = () => {
        if (qtyValEl) qtyValEl.textContent = qty;
        if (addBtnEl) {
          addBtnEl.textContent = `Tambah ke Keranjang · ${ROTI.fmtIDR(product.price * qty)}`;
        }
      };

      document.getElementById('qtyMinus')?.addEventListener('click', () => {
        qty = Math.max(1, qty - 1);
        syncButton();
      });

      document.getElementById('qtyPlus')?.addEventListener('click', () => {
        qty += 1;
        syncButton();
      });

      variantsEl?.addEventListener('click', (e) => {
        const chip = e.target.closest('.variant-chip');
        if (!chip) return;
        activeVar = chip.dataset.v;
        variantsEl.querySelectorAll('.variant-chip').forEach((c) => {
          c.classList.toggle('active', c === chip);
        });
      });

      addBtnEl?.addEventListener('click', () => {
        ROTI.addToCart(product.id, qty, activeVar);
        addBtnEl.textContent = 'Ditambahkan ke Keranjang';
        setTimeout(() => {
          syncButton();
        }, 1200);
        ROTI.openCart();
      });

      // Related products (same category first, fill up to 3)
      const relatedWrap = document.getElementById('relatedWrap');
      const relatedGrid = document.getElementById('relatedGrid');
      if (relatedGrid && relatedWrap) {
        const sameCategory = products.filter((x) => x.category === product.category && x.id !== product.id);
        const others = products.filter((x) => x.category !== product.category && x.id !== product.id);
        const related = [...sameCategory, ...others].slice(0, 3);

        if (related.length) {
          relatedGrid.innerHTML = related
            .map((r) => ROTI.renderProductCard(r, { featured: false, showQuickAdd: true }))
            .join('');
        } else {
          relatedWrap.style.display = 'none';
        }
      }

      if (window.__revealObserve) window.__revealObserve();
    });
  }

  // ---------- Contact & Live Cart Order Summary ----------
  function initContact() {
    const form = document.getElementById('contactForm');
    const summaryEl = document.getElementById('orderSummary');
    const feedbackEl = document.getElementById('formFeedback');
    const topicEl = document.getElementById('topik');

    const renderOrderSummary = () => {
      if (!summaryEl) return;
      const cart = ROTI.getCart();
      if (!cart.length || !ROTI.PRODUCTS.length) {
        summaryEl.hidden = true;
        summaryEl.innerHTML = '';
        return;
      }

      let total = 0;
      const rows = cart
        .map((item) => {
          const p = ROTI.getProductById(item.id);
          if (!p) return '';
          const sub = p.price * item.qty;
          total += sub;
          return `<div class="order-summary__row">
            <span>${ROTI.escapeHtml(p.name)} (${ROTI.escapeHtml(item.variant)}) &times; ${item.qty}</span>
            <span class="tabular-nums">${ROTI.fmtIDR(sub)}</span>
          </div>`;
        })
        .join('');

      if (!rows) {
        summaryEl.hidden = true;
        return;
      }

      summaryEl.hidden = false;
      summaryEl.innerHTML = `
        <div class="order-summary__head">
          <span>Ringkasan Keranjang Pre-Order</span>
          <button type="button" id="editCartFromContact" class="link-action">Ubah</button>
        </div>
        <div class="order-summary__list">${rows}</div>
        <div class="order-summary__total">
          <span>Estimasi Total</span>
          <span>${ROTI.fmtIDR(total)}</span>
        </div>`;

      document.getElementById('editCartFromContact')?.addEventListener('click', ROTI.openCart);

      if (topicEl && !topicEl.value) {
        topicEl.value = 'Pre-order & Pembelian';
      }
    };

    window.addEventListener('ROTI:products', renderOrderSummary);
    window.addEventListener('ROTI:cart', renderOrderSummary);
    ROTI.fetchProducts().then(renderOrderSummary);

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nama = document.getElementById('nama')?.value.trim() || 'Pelanggan';
        const hadCart = ROTI.getCart().length > 0;

        if (hadCart) {
          ROTI.clearCart();
        }

        const msg = hadCart
          ? `Terima kasih, ${nama}. Pesanan pre-order dan keranjang kamu sudah kami catat. Tim kami akan segera mengonfirmasi lewat email.`
          : `Terima kasih, ${nama}. Pesanmu sudah kami terima dan akan segera dibalas.`;

        ROTI.showToast(hadCart ? 'Pre-order berhasil dikirim!' : 'Pesan berhasil dikirim!');

        if (feedbackEl) {
          feedbackEl.textContent = msg;
          feedbackEl.classList.add('show');
        }

        form.reset();
        renderOrderSummary();
      });
    }
  }

  // ---------- Route Dispatcher ----------
  if (page === 'home') initHome();
  else if (page === 'menu') initMenu();
  else if (page === 'product') initProduct();
  else if (page === 'contact') initContact();
})();
