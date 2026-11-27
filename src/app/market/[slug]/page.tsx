import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FolderDown,
  Infinity as InfinityIcon,
  ShieldCheck,
  Star,
  Tag,
} from "lucide-react";
import {
  getProductDetailBySlug,
  hasUserPurchasedProduct,
} from "@/application/catalog";
import { getCurrentUser } from "@/infrastructure/auth/session";
import { formatIdr, getDiscountBreakdown } from "@/domain/pricing";
import { CATEGORY_LABELS } from "@/shared/brand";
import { PromoTopStrip } from "@/components/market/DiscountUi";
import { EaEmblem } from "@/components/market/EaEmblem";
import { ProductDetailTabs } from "@/components/market/ProductDetailTabs";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductDetailBySlug(slug);
  if (!product) return { title: "Expert Advisor Tidak Ditemukan" };
  return {
    title: `${product.name} — Expert Advisor MT5 (.ex5)`,
    description: product.tagline,
  };
}

export default async function ProductDetailPage(props: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ tab?: string }>;
}) {
  const [{ slug }, sp] = await Promise.all([
    props.params,
    props.searchParams ?? Promise.resolve({} as { tab?: string }),
  ]);
  const [product, user] = await Promise.all([
    getProductDetailBySlug(slug),
    getCurrentUser(),
  ]);

  if (!product) notFound();

  const validTabs = new Set([
    "overview",
    "backtest",
    "parameters",
    "screenshots",
    "changelog",
    "reviews",
  ] as const);
  const initialTab =
    sp.tab &&
    validTabs.has(
      sp.tab as
        | "overview"
        | "backtest"
        | "parameters"
        | "screenshots"
        | "changelog"
        | "reviews"
    )
      ? (sp.tab as
          | "overview"
          | "backtest"
          | "parameters"
          | "screenshots"
          | "changelog"
          | "reviews")
      : "overview";

  const isOwned = user
    ? user.role === "ADMIN" || (await hasUserPurchasedProduct(user.id, product.id))
    : false;
  const promo = getDiscountBreakdown(product.priceIdr, product.originalPriceIdr);

  return (
    <div className="overflow-x-clip bg-[#090A09]">
      {/* Breadcrumb & Bilah Konteks */}
      <div className="border-b border-[#1F231F] bg-[#0B0C0B]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[#8E958E]">
            <Link
              href="/market"
              className="inline-flex min-h-[28px] items-center gap-1 py-1 transition-colors hover:text-[#C8F970]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Katalog EA
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/market?category=${product.category}`}
              className="inline-flex min-h-[28px] items-center py-1 transition-colors hover:text-[#C8F970]"
            >
              {CATEGORY_LABELS[product.category]}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate font-medium text-[#F4F6F4]">{product.name}</span>
          </nav>

          <span className="font-mono text-[11px] text-[#C8F970]">
            v{product.latestVersion} • MT5 Build {product.mt5MinBuild}+
          </span>
        </div>
      </div>

      {/* Konten Utama 12-Kolom */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Kolom Kiri (8 kol): Header Produk + Tab Detail */}
          <div className="space-y-8 lg:col-span-8">
            <header
              data-nx-reveal="card"
              className="nx-card-sheen rounded-2xl border border-[#1F231F] bg-[#101210] p-5 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <EaEmblem
                  code={product.emblemCode}
                  accent={product.emblemAccent}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-[#C8F970]/40 bg-[#141D0B] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#C8F970]">
                      {CATEGORY_LABELS[product.category]}
                    </span>
                    {promo && (
                      <span className="nx-promo-badge inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-extrabold tabular-nums">
                        <Tag className="h-3 w-3 shrink-0" aria-hidden="true" />
                        Promo -{promo.discountPct}% • Hemat {formatIdr(promo.savingsIdr)}
                      </span>
                    )}
                    {product.reviewCount > 0 && (
                      <Link
                        href={`/market/${product.slug}?tab=reviews#detail-tabs`}
                        className="nx-spring-btn inline-flex min-h-[26px] items-center gap-1 rounded border border-amber-400/35 bg-[#1B170A] px-2.5 py-1 font-mono text-xs text-amber-300 transition-colors hover:border-amber-300 hover:text-amber-200"
                      >
                        <Star className="h-3.5 w-3.5 fill-amber-300" aria-hidden="true" />
                        {product.avgRating.toFixed(1)} ({product.reviewCount} ulasan)
                      </Link>
                    )}
                  </div>

                  <h1
                    data-nx-reveal="heading"
                    style={{ "--nx-delay": "60ms" } as CSSProperties}
                    className="mt-2 text-2xl font-extrabold tracking-tight text-[#F4F6F4] sm:text-3xl"
                  >
                    {product.name}
                  </h1>
                  <p
                    data-nx-reveal="text"
                    style={{ "--nx-delay": "120ms" } as CSSProperties}
                    className="mt-1.5 text-sm leading-relaxed text-[#C3C8C2]"
                  >
                    {product.tagline}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[11px]">
                    {product.symbols.map((sym) => (
                      <span
                        key={sym}
                        className="rounded border border-[#242923] bg-[#0B0C0B] px-2 py-0.5 text-[#F4F6F4]"
                      >
                        {sym}
                      </span>
                    ))}
                    {product.timeframes.map((tf) => (
                      <span
                        key={tf}
                        className="rounded border border-[#1F231F] bg-[#161916] px-2 py-0.5 text-[#8E958E]"
                      >
                        TF {tf}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Strip 4 KPI Inti */}
              {product.totalTrades > 0 ? (
                <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-[#1F231F] pt-5 font-mono sm:grid-cols-4">
                  <div
                    data-nx-reveal="up"
                    style={{ "--nx-delay": "0ms" } as CSSProperties}
                    className="nx-spring-card rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3"
                  >
                    <dt className="text-[11px] uppercase text-[#8E958E]">Profit Bersih</dt>
                    <dd className="mt-1 text-lg font-bold tabular-nums text-[#C8F970]">
                      +{product.netProfitPct.toFixed(1)}%
                    </dd>
                  </div>
                  <div
                    data-nx-reveal="up"
                    style={{ "--nx-delay": "60ms" } as CSSProperties}
                    className="nx-spring-card rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3"
                  >
                    <dt className="text-[11px] uppercase text-[#8E958E]">Max Drawdown</dt>
                    <dd className="mt-1 text-lg font-bold tabular-nums text-amber-300">
                      {product.maxDrawdownPct.toFixed(1)}%
                    </dd>
                  </div>
                  <div
                    data-nx-reveal="up"
                    style={{ "--nx-delay": "120ms" } as CSSProperties}
                    className="nx-spring-card rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3"
                  >
                    <dt className="text-[11px] uppercase text-[#8E958E]">Profit Factor</dt>
                    <dd className="mt-1 text-lg font-bold tabular-nums text-[#F4F6F4]">
                      {product.profitFactor.toFixed(2)}
                    </dd>
                  </div>
                  <div
                    data-nx-reveal="up"
                    style={{ "--nx-delay": "180ms" } as CSSProperties}
                    className="nx-spring-card rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3"
                  >
                    <dt className="text-[11px] uppercase text-[#8E958E]">Win Rate</dt>
                    <dd className="mt-1 text-lg font-bold tabular-nums text-[#C8F970]">
                      {product.winRatePct.toFixed(1)}%
                    </dd>
                  </div>
                </dl>
              ) : (
                <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-[#1F231F] pt-5 font-mono sm:grid-cols-4">
                  <div
                    data-nx-reveal="up"
                    style={{ "--nx-delay": "0ms" } as CSSProperties}
                    className="nx-spring-card rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3"
                  >
                    <dt className="text-[11px] uppercase text-[#8E958E]">Format Biner</dt>
                    <dd className="mt-1 text-base font-bold text-[#C8F970]">MT5 .EX5</dd>
                  </div>
                  <div
                    data-nx-reveal="up"
                    style={{ "--nx-delay": "60ms" } as CSSProperties}
                    className="nx-spring-card rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3"
                  >
                    <dt className="text-[11px] uppercase text-[#8E958E]">Ukuran Berkas</dt>
                    <dd className="mt-1 text-base font-bold tabular-nums text-[#F4F6F4]">
                      {product.latestRelease
                        ? `${(product.latestRelease.fileSizeBytes / 1024).toFixed(1)} KB`
                        : "—"}
                    </dd>
                  </div>
                  <div
                    data-nx-reveal="up"
                    style={{ "--nx-delay": "120ms" } as CSSProperties}
                    className="nx-spring-card rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3"
                  >
                    <dt className="text-[11px] uppercase text-[#8E958E]">Versi Rilis</dt>
                    <dd className="mt-1 text-base font-bold tabular-nums text-[#F4F6F4]">
                      v{product.latestVersion}
                    </dd>
                  </div>
                  <div
                    data-nx-reveal="up"
                    style={{ "--nx-delay": "180ms" } as CSSProperties}
                    className="nx-spring-card rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3"
                  >
                    <dt className="text-[11px] uppercase text-[#8E958E]">Kepemilikan</dt>
                    <dd className="mt-1 text-base font-bold text-[#C8F970]">Lifetime</dd>
                  </div>
                </dl>
              )}
            </header>

            <section
              id="detail-tabs"
              className="nx-section-seam overflow-x-clip rounded-2xl scroll-mt-24 pt-5"
            >
              <div className="nx-scroll-section-body">
                <ProductDetailTabs
                  product={product}
                  isAuthenticated={Boolean(user)}
                  isOwned={isOwned}
                  isAdmin={user?.role === "ADMIN"}
                  initialTab={initialTab}
                />
              </div>
            </section>
          </div>

          {/* Kolom Kanan (4 kol): Kartu Beli Tunggal Lifetime + Panel Promo */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <div
                data-nx-reveal="right"
                style={{ "--nx-delay": "90ms" } as CSSProperties}
                className={`nx-spring-card overflow-hidden rounded-2xl border bg-[#101210] p-5 sm:p-6 ${
                  promo ? "border-[#384326]" : "border-[#2D332C]"
                }`}
              >
                <PromoTopStrip
                  priceIdr={product.priceIdr}
                  originalPriceIdr={product.originalPriceIdr}
                  promoLabel="PROMO RESMI"
                />

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C8F970]/40 bg-[#141D0B] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#C8F970]">
                    <InfinityIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    SEKALI BELI • LIFETIME
                  </span>
                  <span className="font-mono text-xs text-[#8E958E]">
                    v{product.latestVersion}
                  </span>
                </div>

                {promo ? (
                  <div className="mt-4 rounded-xl border border-[#2C3725] bg-[#0B0E0A] p-4">
                    <div className="space-y-1.5 border-b border-[#1E241C] pb-3 font-mono text-xs">
                      <div className="flex items-center justify-between gap-2 text-[#9BA39B]">
                        <span>Harga Normal</span>
                        <del className="tabular-nums decoration-[#9BA39B]/85 decoration-[1.5px]">
                          {formatIdr(promo.originalPriceIdr)}
                        </del>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[#FCD34D]">
                        <span>Potongan Diskon ({promo.discountPct}%)</span>
                        <span className="font-bold tabular-nums">
                          -{formatIdr(promo.savingsIdr)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="block font-mono text-[11px] uppercase tracking-wider text-[#C3C8C2]">
                          Harga Promo
                        </span>
                        <div className="font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[#C8F970]">
                          {formatIdr(promo.priceIdr)}
                        </div>
                      </div>
                      <span className="nx-promo-badge inline-flex items-center rounded-lg px-2.5 py-1 font-mono text-xs font-extrabold tabular-nums">
                        Diskon {promo.discountPct}%
                      </span>
                    </div>

                    <p className="mt-2 font-mono text-[11px] font-semibold tabular-nums text-[#FCD34D]">
                      Anda hemat {formatIdr(promo.savingsIdr)} — bayar sekali untuk seumur hidup.
                    </p>
                  </div>
                ) : (
                  <div className="mt-4">
                    <div className="font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[#F4F6F4]">
                      {formatIdr(product.priceIdr)}
                    </div>
                    <p className="mt-1 text-xs text-[#8E958E]">
                      Bayar sekali dalam Rupiah — tanpa biaya sewa atau perpanjangan.
                    </p>
                  </div>
                )}

                <ul className="mt-5 space-y-2.5 border-y border-[#1F231F] py-4 text-xs text-[#C3C8C2]">
                  {[
                    "Berkas biner MetaTrader 5 (.ex5) asli terverifikasi SHA-256",
                    "Termasuk preset resmi (.set) siap muat di terminal MT5",
                    "Akses unduh permanen & pembaruan versi gratis di Koleksi Saya",
                    "Langsung pasang di MetaTrader 5 tanpa aktivasi rumit",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8F970]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {isOwned ? (
                  <div className="mt-5 space-y-2.5">
                    <div className="flex items-center gap-2 rounded-lg border border-[#C8F970]/40 bg-[#141D0B] px-3 py-2 text-xs font-medium text-[#C8F970]">
                      <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                      EA ini sudah tersedia di Koleksi Saya Anda
                    </div>
                    {product.latestRelease && (
                      <a
                        href={`/api/downloads/${product.latestRelease.id}`}
                        className="nx-spring-btn nx-btn-shine flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8F970] px-4 py-3 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        Unduh .ex5 (v{product.latestRelease.version})
                      </a>
                    )}
                    <Link
                      href="/library"
                      className="nx-spring-btn flex w-full items-center justify-center gap-2 rounded-xl border border-[#2D332C] bg-[#161916] px-4 py-2.5 text-sm font-semibold text-[#F4F6F4] transition-colors hover:border-[#C8F970]/45"
                    >
                      <FolderDown className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
                      Buka Koleksi Saya
                    </Link>
                  </div>
                ) : (
                  <div className="mt-5 space-y-2.5">
                    {product.checkoutUrl ? (
                      <a
                        href={product.checkoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nx-spring-btn nx-btn-shine group flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8F970] px-4 py-3 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
                      >
                        Beli via Mayar — Sekali Bayar
                        <ArrowRight className="nx-btn-arrow h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        href={`/checkout?slug=${product.slug}`}
                        className="nx-spring-btn nx-btn-shine group flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8F970] px-4 py-3 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
                      >
                        Beli Sekarang — Sekali Bayar
                        <ArrowRight className="nx-btn-arrow h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}

                    <Link
                      href={`/checkout?slug=${product.slug}`}
                      className="nx-spring-btn flex w-full items-center justify-center gap-2 rounded-xl border border-[#2D332C] bg-[#161916] px-4 py-2 text-xs font-semibold text-[#C3C8C2] transition-colors hover:border-[#C8F970]/45 hover:text-[#F4F6F4]"
                    >
                      Catat Pesanan / Status Pembayaran
                    </Link>

                    <p className="text-center font-mono text-[11px] text-[#8E958E]">
                      Pembayaran Resmi Mayar (nexapip.myr.id) • Akses .EX5 Terbuka Setelah Verifikasi Lunas
                    </p>
                  </div>
                )}
              </div>

              {/* Spesifikasi Teknis Ringkas */}
              <div
                data-nx-reveal="right"
                style={{ "--nx-delay": "170ms" } as CSSProperties}
                className="nx-spring-card rounded-2xl border border-[#1F231F] bg-[#101210] p-5"
              >
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F6F4]">
                  Spesifikasi Teknis
                </h2>
                <dl className="mt-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#8E958E]">Format Biner</dt>
                    <dd className="font-mono font-semibold text-[#C8F970]">MT5 .EX5</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#8E958E]">Ukuran Berkas</dt>
                    <dd className="font-mono tabular-nums text-[#F4F6F4]">
                      {product.latestRelease
                        ? `${(product.latestRelease.fileSizeBytes / 1024).toFixed(1)} KB`
                        : "—"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#8E958E]">MT5 Build Min</dt>
                    <dd className="font-mono tabular-nums text-[#F4F6F4]">
                      Build {product.mt5MinBuild}+
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#8E958E]">Deposit Disarankan</dt>
                    <dd className="font-mono tabular-nums text-[#F4F6F4]">
                      {formatIdr(product.minDepositIdr)}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="shrink-0 text-[#8E958E]">Broker Ideal</dt>
                    <dd className="text-right text-[#C3C8C2]">
                      {product.recommendedBrokerType}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#8E958E]">Total Pembeli</dt>
                    <dd className="font-mono tabular-nums text-[#C8F970]">
                      {product.purchaseCount.toLocaleString("id-ID")} trader
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
