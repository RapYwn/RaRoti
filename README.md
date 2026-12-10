# RaRoti. — Website Bakery Artisan Yogyakarta

Website portofolio toko roti artisan **RaRoti.** (*"Dari oven, untuk kamu."*) yang berbasis di **Prawirotaman, Yogyakarta**. Dibangun menggunakan *vanilla web stack* modern dengan pendekatan desain editorial mewah, fotografi studio produk, transisi antar-halaman *velvet cross-dissolve* yang halus, dukungan **Light & Dark Mode**, serta telah dioptimalkan dan diuji di seluruh ukuran layar (mobile, landscape, tablet, hingga desktop).

---

## Fitur Utama

- **Desain Editorial & Fotografi Studio**: Menggunakan tipografi *display* `Fraunces` dan `Plus Jakarta Sans` dengan 12 foto editorial khusus untuk *hero*, suasana dapur, dan seluruh katalog roti.
- **Transisi Halaman *Atmospheric Velvet Cross-Dissolve***: Perpindahan antar-halaman berlangsung mulus dengan *velvet radial veil*, *soft blur focus*, kurva sinus murni (`cubic-bezier(0.37, 0, 0.63, 1)`), serta *link prefetching* otomatis saat *hover* atau sentuhan.
- **Animasi Scroll Berbasis GPU**: Seluruh efek *reveal* digerakkan oleh `IntersectionObserver` dengan properti GPU (`transform`, `opacity`, `clip-path`) serta menghormati preferensi `prefers-reduced-motion`.
- **Light & Dark Mode Persisten**: Pergantian tema terang dan gelap tanpa kedipan (*FOUC-free*) yang tersimpan otomatis di `localStorage`.
- **Katalog Interaktif & Filter Kategori**: Filter kategori pada halaman Menu dilengkapi indikator pil meluncur (*gliding pill*) serta sinkronisasi *hash* URL (mis. `menu.html#sourdough`).
- **Keranjang Belanja & Ringkasan Pre-Order**: *Cart drawer* responsif berbasis `localStorage` (`roti_cart`) yang terhubung langsung ke ringkasan pesanan pada halaman Kontak.
- **Responsif di Semua Perangkat**: Mendukung *safe-area* perangkat modern (`viewport-fit=cover`), target sentuh minimal `40px–44px`, bar filter geser horizontal di layar kecil, serta *mobile menu drawer* khusus orientasi *portrait* maupun *landscape*.

---

## Teknologi

| Bagian | Implementasi |
| --- | --- |
| Markup | HTML5 semantik (5 halaman) |
| Styling | CSS3 *custom properties*, Grid/Flexbox, Light & Dark Mode, *Scroll-Driven Progress* |
| Tipografi | Google Fonts (`Fraunces` & `Plus Jakarta Sans`) |
| Interaksi | Vanilla JavaScript modular (`app.js`, `reveal.js`, `pages.js`) |
| Data Produk | JSON statis (`assets/data/products.json`) dimuat melalui `fetch()` |
| Animasi & Transisi | `IntersectionObserver`, *velvet cross-dissolve*, animasi GPU-composited |
| Penyimpanan Lokal | `localStorage` untuk keranjang (`roti_cart`) & preferensi tema |

---

## Struktur Direktori

```text
RaRoti/
├── README.md
├── index.html                    # Halaman utama (Hero, Signature, Filosofi Dapur, Alur, Testimoni)
├── menu.html                     # Katalog lengkap dengan filter kategori & sinkronisasi hash URL
├── product.html                  # Detail produk, pemilih varian, kuantitas, dan produk terkait
├── about.html                    # Cerita dapur RaRoti. Yogyakarta, prinsip kerja, dan tim baker
├── contact.html                  # Formulir pre-order & kontak dengan ringkasan keranjang langsung
└── assets/
    ├── css/
    │   ├── style.css             # Design system, layout responsif, tema light/dark, transisi halaman
    │   └── reveal-animations.css # Animasi scroll reveal berbasis GPU & reduced-motion
    ├── data/
    │   └── products.json         # Katalog 10 produk artisan RaRoti.
    ├── images/                   # 12 foto studio bakery & produk (.jpg)
    └── js/
        ├── app.js                # Runtime inti: tema, cache produk, cart drawer, transisi & prefetch
        ├── reveal.js             # Engine scroll reveal berbasis IntersectionObserver
        └── pages.js              # Controller spesifik per halaman (home, menu, product, contact)
```

---

## Menjalankan Secara Lokal

Karena katalog produk dimuat melalui `fetch('assets/data/products.json')`, jalankan proyek ini menggunakan HTTP server lokal (bukan membuka file HTML secara langsung lewat `file://`).

Contoh menggunakan Node.js:

```bash
npx serve .
```

Lalu buka `http://localhost:3000` di browser.

---

## Lokasi & Kontak Dapur

- **Alamat**: Jl. Prawirotaman No. 12, Mergangsan, Yogyakarta 55153
- **Jam Buka**: Senin – Sabtu (07.00 – 20.00 WIB) · Minggu (08.00 – 15.00 WIB)
- **Email**: `hello@raroti.id`
