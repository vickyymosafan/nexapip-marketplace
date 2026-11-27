import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Infinity as InfinityIcon, ShieldCheck, Tag } from "lucide-react";
import { listCatalogProducts } from "@/application/catalog";
import { MarketCatalogClient } from "@/components/market/MarketCatalogClient";
import { BrandMark } from "@/components/layout/BrandMark";
import { getDiscountBreakdown } from "@/domain/pricing";
import type { StrategyCategory } from "@/domain/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Expert Advisor MT5 (.ex5)",
  description:
    "Jelajahi katalog Expert Advisor MetaTrader 5 (.ex5) terkurasi di NexaPip. Sekali beli untuk kepemilikan permanen (lifetime) dalam Rupiah.",
};

const VALID_CATEGORIES = new Set<string>([
  "ALL",
  "GOLD_XAUUSD",
  "SCALPER",
  "TREND",
  "PROP_FIRM",
  "GRID_HEDGING",
  "NEWS_FILTER",
  "UTILITY",
]);

export default async function MarketPage(props: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const sp = await props.searchParams;
  const products = await listCatalogProducts({ sort: "popular" });
  const initialCategory = (
    sp.category && VALID_CATEGORIES.has(sp.category) ? sp.category : "ALL"
  ) as StrategyCategory | "ALL";

  const backtested = products.filter((p) => p.totalTrades > 0);
  const avgPf =
    backtested.length > 0
      ? (backtested.reduce((s, p) => s + p.profitFactor, 0) / backtested.length).toFixed(2)
      : null;
  const promos = products
    .map((p) => getDiscountBreakdown(p.priceIdr, p.originalPriceIdr))
    .filter((d): d is NonNullable<typeof d> => d !== null);
  const maxDiscountPct =
    promos.length > 0 ? Math.max(...promos.map((d) => d.discountPct)) : null;

  return (
    <div className="bg-[#090A09]">
      {/* Header Katalog Editorial */}
      <section className="nx-grid-bg overflow-x-clip border-b border-[#1F231F]">
        <div className="nx-section-exit-bridge mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p
                data-nx-reveal="text"
                style={{ "--nx-delay": "0ms" } as CSSProperties}
                className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F970]"
              >
                <BrandMark size={16} variant="mark" className="text-[#F4F6F4]" />
                NexaPip Marketplace // Khusus MetaTrader 5 (.ex5)
              </p>
              <h1
                data-nx-reveal="heading"
                style={{ "--nx-delay": "70ms" } as CSSProperties}
                className="mt-2 text-3xl font-extrabold tracking-tight text-[#F4F6F4] sm:text-4xl"
              >
                Katalog Expert Advisor MT5
              </h1>
              <p
                data-nx-reveal="text"
                style={{ "--nx-delay": "130ms" } as CSSProperties}
                className="mt-2.5 text-sm leading-relaxed text-[#8E958E]"
              >
                Bandingkan kurva ekuitas historis, batas drawdown, simbol, dan parameter
                input tiap strategi. Semua produk tersedia dengan skema sekali beli untuk
                kepemilikan permanen.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center">
              {maxDiscountPct && (
                <div
                  data-nx-reveal="card"
                  style={{ "--nx-delay": "80ms" } as CSSProperties}
                  className="nx-spring-card nx-card-sheen rounded-xl border border-amber-400/40 bg-[#191508] px-4 py-3"
                >
                  <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#FCD34D]">
                    <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                    Promo Aktif ({promos.length} EA)
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold tabular-nums text-[#F4F6F4]">
                    Diskon s.d. {maxDiscountPct}%
                  </div>
                </div>
              )}
              <div
                data-nx-reveal="card"
                style={{ "--nx-delay": maxDiscountPct ? "150ms" : "80ms" } as CSSProperties}
                className="nx-spring-card nx-card-sheen rounded-xl border border-[#1F231F] bg-[#101210] px-4 py-3"
              >
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#C8F970]">
                  <InfinityIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Kepemilikan
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-[#F4F6F4]">
                  100% Lifetime
                </div>
              </div>
              <div
                data-nx-reveal="card"
                style={{ "--nx-delay": maxDiscountPct ? "220ms" : "150ms" } as CSSProperties}
                className="nx-spring-card nx-card-sheen rounded-xl border border-[#1F231F] bg-[#101210] px-4 py-3"
              >
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#C8F970]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {avgPf ? "Rata-Rata PF" : "Katalog Aktif"}
                </div>
                <div className="mt-1 font-mono text-sm font-bold tabular-nums text-[#F4F6F4]">
                  {avgPf ? `${avgPf} (${products.length} EA)` : `${products.length} EA (.EX5)`}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="nx-section-seam overflow-x-clip">
        <div className="nx-scroll-section-body mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <MarketCatalogClient
            initialProducts={products}
            initialCategory={initialCategory}
            initialQuery={sp.q || ""}
          />
        </div>
      </section>
    </div>
  );
}
