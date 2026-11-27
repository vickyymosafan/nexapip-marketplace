"use client";

import { type CSSProperties, useMemo, useState } from "react";
import { Filter, RotateCcw, Search, SlidersHorizontal, Tag } from "lucide-react";
import type { CatalogProductSummary } from "@/application/catalog";
import { getDiscountBreakdown } from "@/domain/pricing";
import type { StrategyCategory } from "@/domain/types";
import { STRATEGY_CATEGORIES } from "@/shared/brand";
import { PromoCatalogBanner } from "./DiscountUi";
import { EaProductCard } from "./EaProductCard";

interface MarketCatalogClientProps {
  initialProducts: CatalogProductSummary[];
  initialCategory?: StrategyCategory | "ALL";
  initialQuery?: string;
}

const SYMBOLS = [
  "ALL",
  "XAUUSD",
  "EURUSD",
  "GBPUSD",
  "USDJPY",
  "GBPJPY",
  "NAS100",
  "US30",
  "AUDCAD",
];

export function MarketCatalogClient({
  initialProducts,
  initialCategory = "ALL",
  initialQuery = "",
}: MarketCatalogClientProps) {
  const [category, setCategory] = useState<StrategyCategory | "ALL">(initialCategory);
  const [search, setSearch] = useState(initialQuery);
  const [symbol, setSymbol] = useState("ALL");
  const [maxDrawdown, setMaxDrawdown] = useState<number>(25);
  const [promoOnly, setPromoOnly] = useState(false);
  const [sortBy, setSortBy] = useState<
    "popular" | "discount" | "rating" | "price_asc" | "price_desc" | "drawdown" | "profit"
  >("popular");

  const promoCount = useMemo(
    () =>
      initialProducts.filter(
        (p) => getDiscountBreakdown(p.priceIdr, p.originalPriceIdr) !== null
      ).length,
    [initialProducts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (category !== "ALL" && p.category !== category) return false;
      if (promoOnly && getDiscountBreakdown(p.priceIdr, p.originalPriceIdr) === null) {
        return false;
      }
      if (symbol !== "ALL" && !p.symbols.some((s) => s.toUpperCase().includes(symbol))) {
        return false;
      }
      if (p.maxDrawdownPct > maxDrawdown) return false;
      if (q) {
        const haystack =
          `${p.name} ${p.tagline} ${p.symbols.join(" ")} ${p.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "discount":
        sorted.sort((a, b) => {
          const da = getDiscountBreakdown(a.priceIdr, a.originalPriceIdr);
          const db = getDiscountBreakdown(b.priceIdr, b.originalPriceIdr);
          return (
            (db?.discountPct ?? 0) - (da?.discountPct ?? 0) ||
            (db?.savingsIdr ?? 0) - (da?.savingsIdr ?? 0)
          );
        });
        break;
      case "rating":
        sorted.sort((a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount);
        break;
      case "price_asc":
        sorted.sort((a, b) => a.priceIdr - b.priceIdr);
        break;
      case "price_desc":
        sorted.sort((a, b) => b.priceIdr - a.priceIdr);
        break;
      case "drawdown":
        sorted.sort((a, b) => a.maxDrawdownPct - b.maxDrawdownPct);
        break;
      case "profit":
        sorted.sort((a, b) => b.netProfitPct - a.netProfitPct);
        break;
      case "popular":
      default:
        sorted.sort(
          (a, b) =>
            Number(b.isFeatured) - Number(a.isFeatured) ||
            b.purchaseCount - a.purchaseCount ||
            b.profitFactor - a.profitFactor
        );
        break;
    }
    return sorted;
  }, [initialProducts, category, promoOnly, search, symbol, maxDrawdown, sortBy]);

  function resetFilters() {
    setCategory("ALL");
    setPromoOnly(false);
    setSearch("");
    setSymbol("ALL");
    setMaxDrawdown(25);
    setSortBy("popular");
  }

  return (
    <div className="space-y-6">
      {/* Banner Promo Dinamis Katalog */}
      <PromoCatalogBanner
        products={initialProducts}
        isPromoFilterActive={promoOnly}
        onTogglePromoFilter={() => setPromoOnly((prev) => !prev)}
      />

      {/* Filter Kategori Strategi + Quick Filter Promo */}
      <div className="border-b border-[#1F231F] pb-3.5">
        <div
          role="group"
          aria-label="Filter berdasarkan kategori Expert Advisor MT5"
          className="flex flex-wrap gap-1.5"
        >
          {promoCount > 0 && (
            <button
              type="button"
              aria-pressed={promoOnly}
              onClick={() => setPromoOnly((prev) => !prev)}
              className={`nx-spring-btn inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
                promoOnly
                  ? "border-amber-300 bg-[#FCD34D] text-[#090A09]"
                  : "border-amber-400/45 bg-[#211A08] text-[#FCD34D] hover:border-amber-300"
              }`}
            >
              <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sedang Diskon</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] tabular-nums ${
                  promoOnly
                    ? "bg-[#090A09]/15 text-[#090A09]"
                    : "bg-[#090A09]/60 text-[#FDE68A]"
                }`}
              >
                {promoCount}
              </span>
            </button>
          )}
          {STRATEGY_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            const count =
              cat.id === "ALL"
                ? initialProducts.length
                : initialProducts.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat.id)}
                className={`nx-spring-btn inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? "border-[#C8F970]/50 bg-[#141D0B] text-[#C8F970]"
                    : "border-[#1F231F] bg-[#101210] text-[#C3C8C2] hover:border-[#2D332C] hover:bg-[#161916] hover:text-[#F4F6F4]"
                }`}
              >
                {cat.label}
                <span
                  className={`ml-1.5 rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                    active
                      ? "bg-[#090A09]/60 text-[#C8F970]"
                      : "bg-[#161916] text-[#8E958E]"
                  }`}
                >
                  {count.toLocaleString("id-ID")}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bilah Pencarian & Filter */}
      <search
        aria-label="Pencarian dan filter Expert Advisor MT5"
        data-nx-reveal="up"
        style={{ "--nx-delay": "90ms" } as CSSProperties}
        className="grid grid-cols-1 gap-3 rounded-xl border border-[#1F231F] bg-[#101210] p-4 md:grid-cols-12"
      >
        <div className="relative md:col-span-4">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8E958E]"
            aria-hidden="true"
          />
          <input
            id="market-search"
            type="search"
            aria-label="Cari Expert Advisor MT5"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari XAUUSD, Prop-Firm, Scalper..."
            className="w-full rounded-lg border border-[#242923] bg-[#0B0C0B] py-2 pr-3 pl-9 text-sm text-[#F4F6F4] placeholder:text-[#8E958E] focus:border-[#C8F970] focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <div className="relative flex items-center">
            <Filter
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#8E958E]"
              aria-hidden="true"
            />
            <select
              id="symbol-filter"
              aria-label="Filter simbol trading"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full rounded-lg border border-[#242923] bg-[#0B0C0B] py-2 pr-3 pl-8 text-sm text-[#F4F6F4] focus:border-[#C8F970] focus:outline-none"
            >
              {SYMBOLS.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "Semua Simbol MT5" : `Simbol: ${s}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="md:col-span-2">
          <select
            id="dd-filter"
            aria-label="Batas maksimum drawdown"
            value={maxDrawdown}
            onChange={(e) => setMaxDrawdown(Number(e.target.value))}
            className="w-full rounded-lg border border-[#242923] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] focus:border-[#C8F970] focus:outline-none"
          >
            <option value={25}>DD Maks: Semua</option>
            <option value={5}>DD Maks ≤ 5% (Prop)</option>
            <option value={8}>DD Maks ≤ 8%</option>
            <option value={10}>DD Maks ≤ 10%</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <div className="relative flex items-center">
            <SlidersHorizontal
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#8E958E]"
              aria-hidden="true"
            />
            <select
              id="sort-filter"
              aria-label="Urutkan Expert Advisor"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full rounded-lg border border-[#242923] bg-[#0B0C0B] py-2 pr-3 pl-8 text-sm text-[#F4F6F4] focus:border-[#C8F970] focus:outline-none"
            >
              <option value="popular">Urutkan: Unggulan &amp; Populer</option>
              <option value="discount">Urutkan: Diskon &amp; Hemat Terbesar</option>
              <option value="drawdown">Urutkan: Drawdown Terendah</option>
              <option value="profit">Urutkan: Profit Bersih Tertinggi</option>
              <option value="rating">Urutkan: Rating Tertinggi</option>
              <option value="price_asc">Urutkan: Harga Terendah</option>
              <option value="price_desc">Urutkan: Harga Tertinggi</option>
            </select>
          </div>
        </div>
      </search>

      {/* Ringkasan Hasil */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8E958E]">
        <p className="font-mono tabular-nums">
          Menampilkan{" "}
          <strong className="text-[#F4F6F4]">
            {filtered.length.toLocaleString("id-ID")}
          </strong>{" "}
          dari {initialProducts.length.toLocaleString("id-ID")} Expert Advisor MetaTrader 5
          (.ex5) — seluruh harga sekali beli (lifetime)
        </p>
        {(category !== "ALL" ||
          promoOnly ||
          search ||
          symbol !== "ALL" ||
          maxDrawdown < 25) && (
          <button
            type="button"
            onClick={resetFilters}
            className="nx-spring-btn inline-flex items-center gap-1.5 rounded border border-[#2D332C] bg-[#161916] px-2.5 py-1 text-xs text-[#C3C8C2] transition-colors hover:border-[#C8F970]/45 hover:text-[#C8F970]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset Filter
          </button>
        )}
      </div>

      {/* Grid Produk atau Status Kosong */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#2D332C] bg-[#101210] p-12 text-center">
          <p className="text-base font-semibold text-[#F4F6F4]">
            Tidak ada Expert Advisor MT5 yang sesuai dengan filter saat ini.
          </p>
          <p className="mt-1 text-sm text-[#8E958E]">
            Coba naikkan batas Drawdown Maks atau hapus filter simbol dan kata kunci.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="nx-spring-btn nx-btn-shine mt-4 inline-flex items-center gap-2 rounded-lg bg-[#C8F970] px-4 py-2 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Tampilkan Semua EA MT5
          </button>
        </div>
      ) : (
        <div className="nx-stagger-grid grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product) => (
            <EaProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
