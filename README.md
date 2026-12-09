# 🥖 RaRoti — WEBSITE BAKERY ARTISAN PREMIUM

## 1. TINJAUAN PROYEK

Membangun sebuah website **toko roti artisan premium** yang memiliki tampilan hangat, elegan, modern, responsif, interaktif, dan dengan animasi yang halus.

Website harus terasa seperti website brand bakery artisan / patisserie profesional, bukan seperti website template sederhana.

Prioritaskan:
- UI/UX modern & hangat
- Visual premium & artisan
- Animasi yang halus
- Desain responsif
- Pemuatan cepat (Fast loading)
- Kode yang bersih (Clean code)
- Komponen yang dapat digunakan kembali
- Struktur proyek yang rapi
- Pengalaman pengguna yang nyaman di desktop maupun mobile

---

# 2. ARAH BRAND

Gunakan konsep visual:
**Bakery Artisan Hangat + Minimalisme Modern + Patisserie Premium**

Karakter desain:
- Hangat & Elegan
- Bersih & Modern
- Minimalis & Premium
- Cozy namun tetap profesional

Gunakan whitespace yang cukup sehingga produk roti menjadi fokus utama. Palet warna hangat dengan aksen golden (warna roti panggang), krem, dan warna tanah (earthy tones).

---

# 3. TEKNOLOGI

Menggunakan **vanilla stack** (tanpa build tool berat):

| Bagian              | Teknologi                            |
| -------------------- | ------------------------------------ |
| Markup               | HTML5                                |
| Styling              | CSS3 (custom properties, grid, flex) |
| Interaksi            | Vanilla JavaScript                  |
| Data produk          | JSON (di-load via fetch)            |
| Icon                 | Inline SVG                          |
| Font                 | Google Fonts                        |
| Animasi              | CSS transitions + IntersectionObserver |

---

# 4. STRUKTUR PROYEK

```
RaRoti/
├── README.md                     # Dokumentasi ini
├── index.html                    # Halaman utama
├── about.html                    # Tentang kami
├── menu.html                     # Katalog produk
├── product.html                  # Detail produk
├── contact.html                  # Kontak & order
├── assets/
│   ├── css/
│   │   ├── style.css             # Global styling
│   │   └── reveal-animations.css # Animasi scroll reveal
│   ├── js/
│   │   ├── main.js               # Core interaksi
│   │   └── reveal-animations.js  # Scroll reveal engine
│   └── data/
│       └── products.json         # Data produk
```

---

# 5. FITUR UTAMA

## Beranda (index.html)
- **Hero section** — headline besar, tagline, CTA, foto roti unggulan dengan animasi reveal.
- **Marquee / scrolling banner** — teks berjalan ("Freshly Baked Daily • Sourdough • Artisan Breads").
- **Signature Products** — grid produk unggulan.
- **Our Craft / Why Us** — keunggulan (sourdough asli, bahan organik).
- **Testimonials** — ulasan pelanggan.

## Menu (menu.html)
- Filter kategori (Semua, Sourdough, Pastry, Croissant, Cake, Cookies).
- Grid produk dengan nama, harga (IDR), foto, badge (Best Seller / New).

## Detail Produk (product.html)
- Foto besar, nama, harga, deskripsi, dan pilihan varian.

## Tentang Kami (about.html)
- Cerita brand, filosofi artisan baking, dan nilai-nilai perusahaan.

## Kontak (contact.html)
- Formulir pesanan/pertanyaan, alamat, jam buka, dan kontak.

## Keranjang (localStorage)
- Side drawer keranjang, tambah/hapus item, total harga otomatis.

---

# 6. IDENTITAS BRAND

**Nama brand:** `RaRoti`
**Tagline:** `"Dari oven, untuk kamu."`

**Palet warna:**
- `--cream` (`#FBF6EF`): Background utama
- `--sand` (`#F3E9DC`): Section alternatif
- `--crust` (`#B97A3B`): Aksen utama (golden)
- `--cocoa` (`#3A2A1E`): Teks utama / gelap
- `--flour` (`#FFFFFF`): Permukaan kartu

---

# 7. KUALITAS

- **Aksesibilitas**: Kontras cukup, label jelas, `alt` pada gambar.
- **Responsif**: Mobile-first dengan typography yang fleksibel.
- **Performa**: Kode minimal dan lazy-load gambar.
- **Animasi**: Micro-interactions yang halus dan tidak berlebihan.
