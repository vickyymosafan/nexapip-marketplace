import Link from "next/link";
import { ArrowUpRight, Filter, Percent, Sparkles, Tag } from "lucide-react";
import type { CatalogProductSummary } from "@/application/catalog";
import { formatIdr, getDiscountBreakdown } from "@/domain/pricing";

interface PromoTopStripProps {
  priceIdr: number;
  originalPriceIdr: number | null;
  compact?: boolean;
  promoLabel?: string;
}

/**
 * Pita header diskon di bagian atas kartu produk promo.
 * Tampil penuh tepi-ke-tepi saat produk memiliki harga coret lebih tinggi dari harga aktif.
 */
export function PromoTopStrip({
  priceIdr,
  originalPriceIdr,
  compact = false,
  promoLabel = "PROMO LIFETIME",
}: PromoTopStripProps) {
  const promo = getDiscountBreakdown(priceIdr, originalPriceIdr);
  if (!promo) return null;

  return (
    <div
      className={`nx-promo-ribbon flex flex-wrap items-center justify-between gap-2 font-mono ${
        compact
          ? "-mx-4 -mt-4 mb-3.5 px-4 py-2 text-[11px]"
          : "-mx-5 -mt-5 mb-4 px-5 py-2.5 text-[11px] sm:-mx-6 sm:-mt-6 sm:px-6"
      }`}
    >
      <span className="inline-flex items-center gap-1.5 font-bold tracking-[0.08em] text-[#FDE68A] uppercase">
        <Tag className="h-3.5 w-3.5 shrink-0 text-[#FCD34D]" aria-hidden="true" />
        <span>
          {promoLabel} • -{promo.discountPct}%
        </span>
      </span>

      <span className="inline-flex items-center gap-1 rounded-full border border-[#C8F970]/45 bg-[#141D0B] px-2.5 py-0.5 font-semibold tabular-nums text-[#C8F970]">
        Hemat {formatIdr(promo.savingsIdr)}
      </span>
    </div>
  );
}

interface PriceDiscountPanelProps {
  priceIdr: number;
  originalPriceIdr: number | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Blok harga terstruktur yang menonjolkan perbandingan Harga Normal (coret),
 * badge persentase diskon kontras tinggi, harga promo aktif, serta nominal penghematan.
 */
export function PriceDiscountPanel({
  priceIdr,
  originalPriceIdr,
  size = "md",
  className = "",
}: PriceDiscountPanelProps) {
  const promo = getDiscountBreakdown(priceIdr, originalPriceIdr);

  if (!promo) {
    return (
      <div className={className}>
        <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#8E958E]">
          Sekali Beli • Lifetime
        </span>
        <span
          className={`mt-0.5 block font-mono font-extrabold tabular-nums text-[#F4F6F4] ${
            size === "lg"
              ? "text-2xl sm:text-3xl"
              : size === "md"
                ? "text-lg sm:text-2xl"
                : "text-base"
          }`}
        >
          {formatIdr(priceIdr)}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-[#2C3725] bg-[#0D130B]/92 ${
        size === "sm" ? "px-3 py-2" : "px-3.5 py-2.5"
      } ${className}`}
    >
      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
        <span className="uppercase tracking-[0.06em] text-[#C3C8C2]">
          Harga Promo
        </span>
        <span className="nx-promo-badge inline-flex items-center rounded px-1.5 py-0.5 text-[11px] leading-tight font-extrabold tabular-nums">
          -{promo.discountPct}%
        </span>
        <del className="tabular-nums text-[#9BA39B] decoration-[#9BA39B]/85 decoration-[1.5px]">
          {formatIdr(promo.originalPriceIdr)}
        </del>
      </div>

      <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <span
          className={`font-mono font-extrabold tabular-nums tracking-tight text-[#C8F970] ${
            size === "lg"
              ? "text-2xl sm:text-3xl"
              : size === "md"
                ? "text-xl sm:text-2xl"
                : "text-base sm:text-lg"
          }`}
        >
          {formatIdr(promo.priceIdr)}
        </span>
        <span className="whitespace-nowrap font-mono text-[11px] font-semibold tabular-nums text-[#FCD34D]">
          Hemat {formatIdr(promo.savingsIdr)}
        </span>
      </div>
    </div>
  );
}

interface PromoCatalogBannerProps {
  products: readonly CatalogProductSummary[];
  onTogglePromoFilter?: () => void;
  isPromoFilterActive?: boolean;
  className?: string;
}

/**
 * Strip banner promo dinamis yang merangkum produk berdiskon di Section 04 maupun /market.
 * Hanya tampil apabila ada minimal 1 produk dengan harga coret valid.
 */
export function PromoCatalogBanner({
  products,
  onTogglePromoFilter,
  isPromoFilterActive = false,
  className = "",
}: PromoCatalogBannerProps) {
  const discounted = products
    .map((product) => ({
      product,
      promo: getDiscountBreakdown(product.priceIdr, product.originalPriceIdr),
    }))
    .filter(
      (
        entry
      ): entry is {
        product: CatalogProductSummary;
        promo: NonNullable<ReturnType<typeof getDiscountBreakdown>>;
      } => entry.promo !== null
    );

  if (discounted.length === 0) return null;

  const maxDiscountPct = Math.max(...discounted.map((item) => item.promo.discountPct));
  const maxSavingsIdr = Math.max(...discounted.map((item) => item.promo.savingsIdr));

  return (
    <div
      className={`nx-promo-surface rounded-2xl border p-4 shadow-[0_14px_36px_rgba(0,0,0,0.42)] sm:px-5 sm:py-4 ${className}`}
    >
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="nx-promo-badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-extrabold uppercase tracking-wider">
              <Percent className="h-3 w-3 shrink-0" aria-hidden="true" />
              Promo Aktif NexaPip
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C8F970]/40 bg-[#141D0B] px-2.5 py-0.5 font-semibold text-[#C8F970]">
              <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
              {discounted.length} EA Sedang Diskon
            </span>
          </div>

          <p className="mt-2 text-sm font-bold text-[#F4F6F4] sm:text-base">
            Potongan Harga Rilis hingga{" "}
            <span className="whitespace-nowrap text-[#FCD34D]">{maxDiscountPct}%</span>{" "}
            — Hemat langsung sampai{" "}
            <span className="whitespace-nowrap font-mono tabular-nums text-[#C8F970]">
              {formatIdr(maxSavingsIdr)}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-[#C3C8C2]">
            Berlaku untuk lisensi permanen (Sekali Beli Lifetime) melalui checkout resmi Mayar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {discounted.map(({ product, promo }) => (
            <Link
              key={product.id}
              href={`/market/${product.slug}`}
              className="nx-spring-btn inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-[#2D3828] bg-[#0B0E0A]/90 px-3 py-1.5 font-mono text-xs font-semibold text-[#F4F6F4] hover:border-[#C8F970]/70 hover:text-[#C8F970]"
            >
              <span className="truncate">{product.emblemCode}</span>
              <span className="rounded bg-[#211A08] px-1.5 py-0.5 text-[11px] font-bold text-[#FCD34D]">
                -{promo.discountPct}%
              </span>
              <span className="tabular-nums text-[#C8F970]">
                {formatIdr(promo.priceIdr)}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#8E958E]" aria-hidden="true" />
            </Link>
          ))}

          {onTogglePromoFilter && (
            <button
              type="button"
              aria-pressed={isPromoFilterActive}
              onClick={onTogglePromoFilter}
              className={`nx-spring-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                isPromoFilterActive
                  ? "border-[#C8F970] bg-[#C8F970] text-[#090A09]"
                  : "border-amber-400/50 bg-[#211A08] text-[#FCD34D] hover:border-amber-300"
              }`}
            >
              <Filter className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{isPromoFilterActive ? "Filter Promo Aktif" : "Tampilkan Hanya Promo"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
