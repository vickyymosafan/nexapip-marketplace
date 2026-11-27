# NexaPip — Marketplace Expert Advisor MetaTrader 5 (`.ex5`) Indonesia

Platform *marketplace* khusus jual-beli **Expert Advisor MetaTrader 5 (`.ex5`)** dengan model **sekali beli, milik selamanya (*Lifetime*)** dalam Rupiah (`IDR`).

## Fitur Utama

- **Model Sekali Beli Permanen (Lifetime IDR)**: Tanpa skema sewa bulanan, tanpa pengikatan akun rumit — beli sekali dalam Rupiah melalui Mayar (`nexapip.myr.id`: QRIS, E-Wallet, Virtual Account, atau kartu) dan simpan selamanya di **Koleksi Saya (`/library`)** setelah pembayaran diverifikasi.
- **Brankas Biner `.ex5` Khusus MT5**: Berkas tersimpan di luar `public/` pada `./storage/ex5/`, tervalidasi ekstensi, header biner `.ex5`, batas ukuran, serta checksum **SHA-256** (otomatis menolak `.ex4` dan `.mq5`), dilengkapi preset resmi `.set`.
- **Pengalaman Visual Gelap Anti-Slop**: Palette Orvyn Charcoal (`#090A09` / `#101210`) + aksen Chartreuse-Lime (`#C8F970`), logo geometris resmi *Precision Nexus N*, maskot 3D interaktif lintas section, serta kurva ekuitas historis interaktif.
- **Studio Penjual (`/admin`)**: Kelola katalog EA, unggah biner `.ex5` baru atau pembaruan versi (otomatis tersedia di koleksi pembeli), atur produk unggulan, dan pantau transaksi.

## Mulai Cepat

1. Salin `.env.example` menjadi `.env` lalu sesuaikan `DATABASE_URL` PostgreSQL Anda:
   ```bash
   cp .env.example .env
   ```
2. Pasang dependensi, bangun klien Prisma, sinkronkan skema, dan isi katalog awal (8 EA MT5 + biner sampel `.ex5`):
   ```bash
   pnpm install
   pnpm db:generate
   pnpm db:push
   pnpm db:seed
   ```
3. Jalankan server pengembangan atau build produksi:
   ```bash
   pnpm dev
   # atau produksi:
   pnpm build && pnpm start
   ```

## Akun Admin Studio

Saat menjalankan `pnpm db:seed`, akun Admin Studio (`admin@nexapip.id`) dan dua produk riil (**QuantGridPro v6.0** & **ScalpZone EA v5.10**) akan disinkronkan dari berkas `.ex5` asli ke PostgreSQL. Anda dapat mengatur kata sandi admin awal melalui `SEED_ADMIN_PASSWORD` di `.env`.

## Verifikasi Kualitas

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Arsitektur

- `src/domain/`: Logika domain murni (validasi biner `.ex5`, pemformatan & perhitungan harga tunggal Lifetime IDR).
- `src/application/`: Orkestrasi *use-case* (`catalog`, `checkout`, `library`, `admin`).
- `src/infrastructure/`: Klien PostgreSQL Prisma 7 (`@prisma/adapter-pg`), brankas `.ex5` aman (`storage/ex5/`), sesi HTTP-only + hash kata sandi `scrypt`, serta adapter pembayaran Mayar (`nexapip.myr.id`).
- `src/app/`: Halaman Next.js 16 App Router (`lang="id"`), pelindung rute `src/proxy.ts`, favicon `icon.svg`, `manifest.ts`, dan Route Handlers REST.
