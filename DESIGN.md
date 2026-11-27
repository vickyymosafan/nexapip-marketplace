# DESIGN.md — Sistem Desain NexaPip Marketplace (Arsitektur Orvyn Charcoal + Chartreuse-Lime)

Dokumen ini adalah sumber kebenaran (*single source of truth*) desain visual, arsitektur informasi, dan kontrak anti-slop untuk **NexaPip** — platform marketplace khusus jual-beli **Expert Advisor MetaTrader 5 (`.ex5`)** dengan model **sekali beli, kepemilikan selamanya (*lifetime*)**.

## 1. Kontrak `craftrig://design-options`

| Opsi | Nilai Terpilih | Catatan Implementasi |
|---|---|---|
| `personality` | `futuristic-tech` | Estetika marketplace kuantitatif presisi tinggi, tajam, gelap, tanpa dekorasi *AI slop* |
| `themeMode` | `dark-only` | Mode gelap permanen (`color-scheme: dark`), tanpa *toggle* mode terang |
| `sectionPolarity` | `always-dark-media-showcase` | Kanvas gelap berkelanjutan dengan visual terpadu (*feathered*) dan pendar *radial* terukur |
| `themeToggle` | `none` | Konsisten gelap di semua rute & viewport |
| `lightCanvasTone` | `not-applicable-dark-only` | — |
| `colorFamily` | `custom-hex` (Charcoal-Black + Chartreuse-Lime) | Bebas biru-dongker lama, bebas warna merah muda (*zero pink*) |
| `colorHarmony` | `neutral-with-single-accent` | Netral obsidian-arang dipadukan satu aksen fungsional Chartreuse-Lime (`#C8F970`) |
| `accentUsage` | `functional-beacons` | Lime khusus untuk CTA utama, jalur aktif, tab aktif, dan metrik profit |
| `headingFont` | `inter` (Display tight `-0.04em`) | Hierarki kontras tinggi dua-nada (`#F4F6F4` + `#8E958E`) |
| `bodyFont` | `inter` | Keterbacaan tinggi (`#F4F6F4`, `#C3C8C2`, `#8E958E`) |
| `monoFont` | `jetbrains-mono` | Angka tabular (`tabular-nums`), harga IDR, rasio backtest, versi `.ex5`, dan SHA-256 |
| `typeScale` | `major-third-fluid` | Skala editorial tegas dari judul hero `clamp/responsive` ke micro-label `11px` |
| `layoutPattern` | `classic-12-column` + Asymmetric Editorial | Header 3-kolom simetris tanpa garis pemisah kaku, Hero maskot 3D, sirkuit alur belanja, katalog 12-kolom |
| `surface` | `solid-with-border` | Permukaan solid `#101210` dengan garis tipis `#1F231F` / `#2D332C` |
| `motionLevel` | `subtle-purposeful` | Hero maskot 3D zoom-out -> zoom-in (audio langsung sejak awal intro, kunci scroll selama intro, lalu mengikuti dock tiap section); kontrol Jeda/Putar untuk sirkuit |
| `accessibilityTarget` | `aa-plus-reduced-motion-priority` | Kontras teks ≥ 4.5:1, non-teks ≥ 3:1, tab aksesibel, validasi `:user-invalid`, indikator status non-warna |
| `language` | `id` | 100% Bahasa Indonesia alami (`id-ID`) & mata uang Rupiah (`IDR`) |

## 2. Prinsip Produk Murni Marketplace (Anti-Bloat & Zero Dead Code)

- **Nama Brand**: `NexaPip` (`NexaPip.`, kontak `halo@nexapip.id`, sesi `nexapip_session`).
- **Model Bisnis Tunggal**: Sekali beli untuk kepemilikan permanen (**Lifetime**) dalam Rupiah (`IDR`) via Mayar (QRIS, Virtual Account, E-Wallet, Kartu).
- **Fitur yang Dihapus Total (Dilarang Ada di UI, API, DB, atau Kode Mati)**:
  - Tidak ada API Lisensi (`/docs/license-api`, `/api/v1/license/verify`, `MT5ForgeLicense.mqh`).
  - Tidak ada "Lisensi Saya" / "Portal Lisensi" (`/dashboard`, tabel `License` & `LicenseActivation`).
  - Tidak ada opsi Sewa / Rental (1/3/6/12 bulan).
  - Tidak ada tombol/kanal Unduh Demo untuk Strategy Tester (`/api/downloads/demo/*`).
  - Tidak ada uji `WebRequest()` atau pengikatan nomor akun MT5.
- **Peta Rute Aktif NexaPip**:
  1. `/` — Beranda (Hero Maskot 3D + Alur Belanja NexaPip + Standar Kurasi `.ex5` + Katalog Pilihan + Studio Penjual)
  2. `/market` — Katalog Expert Advisor MT5 (Filter kategori, simbol, Max DD, pencarian, urutan, harga tunggal Lifetime)
  3. `/market/[slug]` — Detail EA (Metrik backtest, kurva ekuitas, parameter & `.set`, pratinjau chart `<dialog>`, riwayat rilis `.ex5`, ulasan pembeli terverifikasi, kartu beli Lifetime)
  4. `/checkout` — Checkout Sekali Beli IDR (Mayar QRIS/VA/E-Wallet -> verifikasi pembayaran sebelum akses unduh `.ex5` & `.set` di Koleksi Saya)
  5. `/library` — **Koleksi Saya** (Brankas permanen EA milik pembeli untuk unduh `.ex5` terbaru, preset `.set`, SHA-256, dan riwayat transaksi)
  6. `/admin` — **Studio NexaPip** (3 tab: Katalog & Rilis `.ex5`, Terbitkan EA Baru, Riwayat Transaksi)
  7. `/login` & `/register` — Autentikasi Pembeli & Admin Studio

## 3. Token Warna Semantik Kanonik (`src/tokens/tokens.ts` & `src/styles/globals.css`)

- **Kanvas & Permukaan**: `#090A09` (`--bg-canvas`), `#101210` (`--bg-surface`), `#161916` (`--bg-raised`), `#1D211D` (`--bg-interactive`).
- **Garis Tepi**: `#1F231F` (`--border-subtle`), `#2D332C` (`--border-strong`).
- **Teks (WCAG AA di atas `#090A09` & `#101210`)**:
  - Primer `#F4F6F4` (~18.4:1)
  - Sekunder `#C3C8C2` (~11.5:1)
  - Redup `#8E958E` (~6.2:1)
  - Dim Display `#7E857E` (~5.1:1)
- **Aksen & Semantik**:
  - Utama Chartreuse-Lime `#C8F970` (teks gelap `#090A09` rasio ~15.8:1)
  - Hover `#D7FB94`
  - Peringatan / Rating `#FACC15` / `#EAB308`
  - Error `#F87171` (latar `#2B1012`)

## 4. Aturan Komponen Anti-Slop

- **Header 3-Kolom Bersih**: Kiri (`Beranda`, `Katalog EA`, `Kategori ▾`), Tengah (`BrandLogo` resmi NexaPip — emblem *Precision Nexus Pip* + wordmark + berlian pip chartreuse-lime), Kanan (`Koleksi Saya`, `Studio` khusus Admin, `Masuk` / chip akun + `Keluar`). Tanpa pita garis pemisah di bawah navbar.
- **Kartu Produk (`EaProductCard`)**: Hierarki jelas — Identitas + Emblem, Simbol/TF mono, Sparkline Ekuitas dalam panel terbenam + 3 metrik kunci (`Profit`, `Max DD`, `PF`), dan footer harga tunggal Lifetime + CTA terfokus.
- **Tabel Responsif**: Memakai container query `@container (width < 600px)` untuk menumpuk baris menjadi kartu pada layar sempit tanpa overflow horizontal.
- **Formulir**: Validasi progresif `:user-invalid` + petunjuk format di atas input + pesan error berikon dan teks eksplisit.

## 5. Sistem Logo Resmi NexaPip ("The Precision Nexus N")

- **Sumber Tunggal Kebenaran**: `src/components/layout/BrandMark.tsx` (`NEXAPIP_MARK_PATHS`, `BrandMark`, `BrandLogo`, `HexCoreBadge`) + berkas vektor statis `public/brand/nexapip-mark.svg`, `public/brand/nexapip-logo.svg`, favicon App Router `src/app/icon.svg`, serta `src/app/manifest.ts`.
- **Konstruksi Grid Optik (`48×48`, simetri rotasi 180° tepat di pusat `24, 24`)**:
  - **Bilah Kiri & Diagonal Atas (`#F4F6F4` / `currentColor`)**: Batang vertikal penuh `y = 7..41` (tebal `8,2` unit) dengan bevel arsitektural 45° di puncak kiri dan kaki bawah.
  - **Bilah Breakout Kanan Penuh (`#94D934 → #C8F970 → #E1FFA3`)**: Melanjutkan diagonal kolinear secara presisi melintasi kanal negatif `3,5` unit di titik pusat, lalu naik penuh hingga `y = 7` dengan puncak bevel 45° dan faset kilau prisma (`#F2FFD1`) — terbaca 100% tegas sebagai monogram **N** mulai `16×16` favicon hingga `512×512`.
  - **Lockup Wordmark (`BrandLogo`)**: Emblem `BrandMark` dipadukan wordmark `NexaPip` ketat (`-0.03em`) dan aksen pip berlian chartreuse-lime 45°.
- **Aksesibilitas & Namespace SVG**: Setiap gradien SVG di-namespace memakai React `useId()` agar aman dirender berulang pada satu halaman tanpa bentrok ID; SVG dekoratif memakai `aria-hidden="true"` dengan nama aksesibel pada elemen tautan/induk.
