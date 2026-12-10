# RaRoti. — Artisan Bakery Website

Website portofolio toko roti artisan **RaRoti.** (*"Dari oven, untuk kamu."*) yang dibangun dengan vanilla stack modern, fotografi studio editorial, animasi GPU-composited, dukungan Light & Dark Mode, serta responsif di desktop, tablet, dan mobile.

---

## Teknologi

| Bagian | Implementasi |
| --- | --- |
| Markup | HTML5 semantik (5 halaman) |
| Styling | CSS3 custom properties, Grid/Flex, Light & Dark Mode, Scroll-Driven Progress |
| Tipografi | Google Fonts (`Fraunces` & `Plus Jakarta Sans`) |
| Interaksi | Vanilla JavaScript modular (`app.js`, `reveal.js`, `pages.js`) |
| Data Produk | JSON statis (`assets/data/products.json`) dimuat via `fetch()` |
| Animasi & Transisi | `IntersectionObserver`, CSS transitions (`transform`, `opacity`, `clip-path`), page transition curtain |
| Keranjang Belanja | Persistent state via `localStorage` (`roti_cart`) |

---

## Struktur Direktori

```text
Web Roti/
├── README.md
├── index.html                  # Halaman utama (Hero, Signature, Filosofi Dapur, Alur, Testimoni)
├── menu.html                   # Katalog lengkap dengan filter kategori & hash URL
├── product.html                # Detail produk, pemilih varian, jumlah, dan produk terkait
├── about.html                  # Cerita RaRoti., prinsip kerja, dan tim baker
├── contact.html                # Form pre-order & pesan dengan ringkasan keranjang langsung
└── assets/
    ├── css/
    │   ├── style.css           # Design system, layout responsif, tema light/dark, komponen
    │   └── reveal-animations.css # Animasi reveal berbasis GPU & prefers-reduced-motion
    ├── data/
    │   └── products.json       # Katalog 10 produk artisan RaRoti.
    ├── images/                 # 12 foto editorial bakery & produk (.jpg)
    └── js/
        ├── app.js              # Core runtime: tema, produk cache, cart drawer, transisi halaman
        ├── reveal.js           # IntersectionObserver reveal engine
        └── pages.js            # Controller per halaman (home, menu, product, contact)
```

---

## Menjalankan Secara Lokal

Karena katalog produk dimuat lewat `fetch('assets/data/products.json')`, jalankan proyek melalui HTTP server lokal (bukan membuka file HTML secara langsung via `file://`).

Contoh menggunakan Node.js atau server statis apa pun:

```bash
npx serve .
```

Lalu buka `http://localhost:3000` di browser.
