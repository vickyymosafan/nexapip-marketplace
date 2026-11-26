# Spesifikasi Desain & Rencana Eksekusi CraftRig: Lokalisasi Penuh Pasar Indonesia (MT5Forge Market)

- **Tanggal**: 2026-11-25
- **Target Pasar**: 100% Indonesia (`id-ID`, Bahasa Indonesia, mata uang `IDR`, pembayaran lokal Midtrans QRIS & Virtual Account)
- ** Tata Kelola**: Mengikuti `craftrig://architecture` & `craftrig://development-principles` (Clean Architecture, kepemilikan file eksklusif per subagent, verifikasi independen di browser lokal).

## 1. Keputusan Arsitektur Utama
1. **Single-Locale Native (`lang="id"`)**: Tanpa pustaka i18n eksternal sesuai prinsip YAGNI karena produk khusus pasar Indonesia.
2. **Representasi Harga Rupiah Utuh (`IDR`)**: Kolom `Int` pada PostgreSQL (`priceLifetimeCents`, `rent1mCents`..`rent12mCents`, `amountCents`, `minDepositUsd`) menyimpan nilai Rupiah utuh (tanpa dikali 100) agar sesuai standar *zero-decimal* Midtrans dan bebas risiko *32-bit signed integer overflow* hingga Rp 2,14 miliar. `Order.currency` default `"IDR"`.
3. **Gateway Pembayaran Default Indonesia**: Default checkout menggunakan provider `midtrans` (mendukung simulasi sandbox deterministik ketika `MIDTRANS_SERVER_KEY` kosong) dan instrumen `ewallet` (QRIS / GoPay / OVO / DANA / ShopeePay) serta Virtual Account Bank (BCA / Mandiri / BNI / BRI).
4. **Terminologi Teknis MT5 (`repo-natural`)**: Istilah industri yang baku di komunitas trader algoritmik Indonesia (`Expert Advisor`, `MetaTrader 5`, `.ex5`, `.set`, `Strategy Tester`, `Drawdown`, `Profit Factor`, `Win Rate`, `Sharpe Ratio`, `Spread`, `Slippage`, `Stop Loss`, `WebRequest()`) dipertahankan, begitu pula kode protokol mesin `Mql5VerifyResponse["code"]` (`LICENSE_VALID`, `ACTIVATION_LIMIT_REACHED`, dll.).

## 2. Pembagian Kepemilikan Berkas (DAG Workstreams)
- **Wave 0 — Foundation, Domain & API Contracts (Principal Orchestrator)**:
  - `prisma/schema.prisma`, `.env.example`, `README.md`, `src/styles/globals.css`
  - `src/shared/brand.ts`, `src/shared/validation.ts`, `src/theme/theme.ts`
  - `src/domain/pricing.ts`, `src/domain/ex5.ts`
  - `src/infrastructure/payments/gateway.ts`
  - `src/application/checkout.ts`, `src/application/admin.ts`
  - `src/app/api/**`, `tests/**`
- **Wave 1A — Storefront, Market & Docs UI (`frontend-developer` #1)**:
  - `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/not-found.tsx`, `src/app/market/page.tsx`, `src/app/market/[slug]/page.tsx`, `src/app/docs/license-api/page.tsx`
  - `src/components/layout/SiteHeader.tsx`, `src/components/layout/SiteFooter.tsx`, `src/components/market/EaProductCard.tsx`, `src/components/market/MarketCatalogClient.tsx`, `src/components/market/ProductDetailTabs.tsx`, `src/components/market/EquityCurveChart.tsx`, `src/components/docs/LicenseApiTester.tsx`
- **Wave 1B — Auth, Checkout, Dashboard & Admin Studio UI (`frontend-developer` #2)**:
  - `src/app/login/page.tsx`, `src/app/register/page.tsx`, `src/app/checkout/page.tsx`, `src/app/dashboard/page.tsx`, `src/app/admin/page.tsx`
  - `src/components/auth/AuthFormClient.tsx`, `src/components/checkout/CheckoutClient.tsx`, `src/components/dashboard/BuyerDashboardClient.tsx`, `src/components/admin/AdminStudioClient.tsx`
- **Wave 1C — Katalog Seed & Data Awal Indonesia (`backend-developer`)**:
  - `prisma/seed.ts` (8 EA berbahasa Indonesia, harga IDR realistis, deposit IDR, kurva ekuitas berbasis Rp 10.000.000, parameter, tangkapan layar, changelog, ulasan trader Indonesia, serta pembaruan idempoten untuk data lama).
- **Wave 2 — Integrasi Deterministik & Verifikasi Browser Independen (`responsive-qa-agent`)**:
  - `pnpm db:push`, `pnpm db:seed`, `pnpm typecheck`, `pnpm test`, `pnpm build`
  - Inspeksi responsif & aksesibilitas multi-viewport (`320px`, `390px`, `768px`, `1280px`, `1440px`) serta uji alur interaktif end-to-end di localhost.
