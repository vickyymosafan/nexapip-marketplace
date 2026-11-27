import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import type { CatalogProductSummary } from "@/application/catalog";
import { computeDiscountPct, formatIdr } from "@/domain/pricing";
import { CATEGORY_LABELS } from "@/shared/brand";
import { EaEmblem } from "./EaEmblem";
import { EquitySparkline } from "./EquityCurveChart";

interface EaProductCardProps {
  product: CatalogProductSummary;
}

export function EaProductCard({ product }: EaProductCardProps) {
  const discountPct = computeDiscountPct(product.priceIdr, product.originalPriceIdr);
  return (
    <article className="nx-stagger-item nx-spring-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1F231F] bg-[#101210] p-4 hover:-translate-y-1 hover:border-[#C8F970]/50 hover:bg-[#131713] hover:shadow-[0_14px_34px_rgba(0,0,0,0.48)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#C8F970] via-[#E1FFA3] to-transparent transition-transform duration-300 group-hover:scale-x-100"
      />
      <div>
        {/* Baris Identitas */}
        <div className="flex items-start gap-3">
          <div className="transition-transform duration-300 group-hover:scale-105">
            <EaEmblem
              code={product.emblemCode}
              accent={product.emblemAccent}
              size="md"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-mono text-[11px] font-medium uppercase tracking-wider text-[#C8F970]">
                {CATEGORY_LABELS[product.category]}
              </span>
              {product.reviewCount > 0 ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded border border-amber-400/35 bg-[#1B170A] px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-amber-300">
                  <Star className="h-3 w-3 fill-amber-300" aria-hidden="true" />
                  {product.avgRating.toFixed(1)} ({product.reviewCount})
                </span>
              ) : (
                <span className="shrink-0 rounded border border-[#C8F970]/35 bg-[#141D0B] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#C8F970]">
                  .EX5
                </span>
              )}
            </div>

            <h3 className="mt-0.5 truncate text-base font-bold tracking-tight text-[#F4F6F4] transition-colors group-hover:text-[#C8F970]">
              <Link
                href={`/market/${product.slug}`}
                className="after:absolute after:inset-0 focus-visible:outline-none"
              >
                {product.name}
              </Link>
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-[#8E958E]">
              {product.tagline}
            </p>
          </div>
        </div>

        {/* Strip Simbol, Timeframe & Versi */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-1.5 border-y border-[#1A1E1A] py-2 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-1">
            {product.symbols.slice(0, 3).map((sym) => (
              <span
                key={sym}
                className="rounded border border-[#242923] bg-[#0B0C0B] px-1.5 py-0.5 text-[#C3C8C2]"
              >
                {sym}
              </span>
            ))}
            <span className="text-[#7E857E]">{product.timeframes.join("/")}</span>
          </div>
          <span className="text-[#8E958E]">v{product.latestVersion}</span>
        </div>

        {/* Panel Sparkline Ekuitas atau Spesifikasi Biner Riil */}
        {product.totalTrades > 0 && product.equitySparkline.length >= 2 ? (
          <div className="mt-3 rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3">
            <div className="h-11 w-full">
              <EquitySparkline values={product.equitySparkline} height={44} />
            </div>

            <dl className="mt-2.5 grid grid-cols-3 gap-2 border-t border-[#181B18] pt-2.5 font-mono">
              <div>
                <dt className="text-[11px] uppercase text-[#8E958E]">Profit</dt>
                <dd className="text-xs font-bold tabular-nums text-[#C8F970]">
                  +{product.netProfitPct.toFixed(0)}%
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-[#8E958E]">Max DD</dt>
                <dd className="text-xs font-bold tabular-nums text-amber-300">
                  {product.maxDrawdownPct.toFixed(1)}%
                </dd>
              </div>
              <div className="text-right">
                <dt className="text-[11px] uppercase text-[#8E958E]">PF</dt>
                <dd className="text-xs font-bold tabular-nums text-[#F4F6F4]">
                  {product.profitFactor.toFixed(2)}
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <div className="mt-3 rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3 font-mono">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#8E958E]">ARSITEKTUR BINER</span>
              <span className="text-[#C8F970]">MT5 Build {product.mt5MinBuild}+</span>
            </div>
            <dl className="mt-2.5 grid grid-cols-3 gap-2 border-t border-[#181B18] pt-2.5">
              <div>
                <dt className="text-[11px] uppercase text-[#8E958E]">Format</dt>
                <dd className="text-xs font-bold text-[#C8F970]">.EX5 Asli</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase text-[#8E958E]">Deposit Min</dt>
                <dd className="text-xs font-bold tabular-nums text-[#F4F6F4]">
                  {formatIdr(product.minDepositIdr)}
                </dd>
              </div>
              <div className="text-right">
                <dt className="text-[11px] uppercase text-[#8E958E]">Preset</dt>
                <dd className="text-xs font-bold text-[#C3C8C2]">.SET Resmi</dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      {/* Footer Harga Tunggal Lifetime */}
      <div className="mt-4 flex items-end justify-between gap-2 pt-1">
        <div>
          <span className="block font-mono text-[11px] uppercase tracking-wider text-[#8E958E]">
            Sekali Beli • Lifetime
          </span>
          {discountPct && product.originalPriceIdr && (
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-xs">
              <s className="tabular-nums text-[#8E958E]">
                {formatIdr(product.originalPriceIdr)}
              </s>
              <span className="rounded border border-[#C8F970]/40 bg-[#141D0B] px-1.5 py-0.5 text-[11px] font-bold text-[#C8F970]">
                -{discountPct}%
              </span>
            </div>
          )}
          <span className="font-mono text-base font-extrabold tabular-nums text-[#F4F6F4]">
            {formatIdr(product.priceIdr)}
          </span>
        </div>

        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#242923] bg-[#161916] text-[#C3C8C2] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[#C8F970]/60 group-hover:bg-[#C8F970] group-hover:text-[#090A09]"
        >
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </article>
  );
}
