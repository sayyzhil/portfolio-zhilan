# PRD - Portfolio Zhilan v2 (`portfolio-zhilan.my.id`)

## 1. Tujuan & Konsep
Murni *design showcase* / *Works Archive* (tanpa halaman/section ABOUT & CONTACT) untuk link bio Instagram. Sangat ringan, cepat di HP, dan dikelola secara lokal lewat `admin.html` tanpa ngoding manual.

## 2. Identitas Visual (Tema Biru Editorial + Paper Art)
- Background: Broken white paper (`#F9F9F9`) — terang dan lega.
- Tinta/Teks: `#1A1A1A`, garis tipis `#D4D4D4`.
- Aksen Utama: Soft Blue (`#8CBCE3`) untuk hover slide-up tegas (tanpa blur/fade) dan tab folder aktif.
- Font: JetBrains Mono (judul besar, kategori, & judul karya — nuansa digital archive / mesin tik modern) & Space Mono (label kecil, tahun, indeks angka `00`–`06`).
- Hover gambar karya: normal `scale(1)` ke zoom-in halus `scale(1.05)`.
- Aksen gerak ringan (tanpa marquee/ticker tape):
  - Text scramble/decode berirama (~2.3 detik) pada headline `Works Archive` saat muat awal.
  - Stagger slide-up (~50ms per tab) pada folder-tab kategori `00`–`06`.
  - Blinking cursor `_` berwarna `#8CBCE3` hanya di dua tempat: sebelah brand top bar dan di akhir headline `Works Archive` (muncul setelah scramble selesai).
  - Rotating index stamp lingkaran (inline SVG `<textPath>`, `ZHILAN • WORKS ARCHIVE • 2026 • `) di sisi kanan header, berputar pelan `22s linear infinite`.

## 3. Header & Navigasi Sticky (Mobile + Desktop)
- **Top Bar (tipis, sticky):** Kiri `ZHILAN`, kanan link kecil `IG ↗` dan `EMAIL ↗` (tanpa menu HOME/WORKS/ABOUT/CONTACT).
- **Folder-Tab Kategori (sticky di bawah top bar):** `00 All`, `01 Projects`, `02 Poster`, `03 Social`, `04 Illustration`, `05 Logo`, `06 Mascot`.
  - Saat mode sticky, tingginya lebih *compact*.
  - Khusus di mobile: **1 baris horizontal scrollable** (`overflow-x: auto`) agar tidak memakan ruang layar HP.
- **Tombol Back / Top:** Tombol tutup/back jelas saat membuka modal detail karya, dan tombol `↑ TOP` di pojok kanan bawah saat scroll jauh.

## 4. Galeri & Performa (`index.html`, `css/style.css`, `js/main.js`)
- Hapus section ABOUT dan CONTACT dari `index.html`.
- Layout Masonry dengan rasio dinamis per kategori (`projects` 16:9, `poster`/`illustration` A4, `social` 9:16, `logo`/`mascot` 1:1).
- Semua gambar wajib `loading="lazy"` dan `decoding="async"`.
- `js/main.js` HANYA merender karya berstatus `published` dari `js/works-data.js`.

## 5. Local CMS (`admin.html`)
- Gunakan File System Access API (`window.showDirectoryPicker`) untuk terhubung ke folder root proyek.
- **Drag & Drop Upload:** Seret gambar `.webp`/`.jpg`/`.png` dari laptop ke browser; otomatis tersalin ke folder `images/works/` dan masuk ke form.
- **Status Karya:** Dropdown `published`, `draft`, `archived`.
- **Manajemen Visual:** Filter kategori, tombol Edit/Hapus, dan Drag & Drop untuk mengubah urutan tampil.
- **Auto-Save:** Satu tombol simpan langsung menulis ulang `js/works-data.js` dengan ID berurutan dan format JS rapi.