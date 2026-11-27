export interface OrderPricingBreakdown {
  subtotalIdr: number;
  platformFeeIdr: number;
  totalIdr: number;
}

/**
 * Memformat angka Rupiah utuh (IDR) dengan pemisah ribuan lokal Indonesia.
 * Contoh: 4490000 -> "Rp 4.490.000".
 */
export function formatIdr(amountIdr: number): string {
  const whole = Math.round(amountIdr);
  return `Rp ${whole.toLocaleString("id-ID")}`;
}

/**
 * Memformat angka Rupiah ringkas untuk label sumbu grafik atau KPI padat.
 * Contoh: 10000000 -> "Rp 10jt", 750000 -> "Rp 750rb".
 */
export function formatIdrCompact(amountIdr: number): string {
  const whole = Math.round(amountIdr);
  if (whole >= 1_000_000) {
    const jt = whole / 1_000_000;
    const formatted = Number.isInteger(jt) ? String(jt) : jt.toFixed(1).replace(".", ",");
    return `Rp ${formatted}jt`;
  }
  if (whole >= 1_000) {
    return `Rp ${Math.round(whole / 1_000)}rb`;
  }
  return formatIdr(whole);
}

export interface DiscountBreakdown {
  originalPriceIdr: number;
  priceIdr: number;
  savingsIdr: number;
  discountPct: number;
}

/**
 * Menghitung persentase diskon dari harga normal terhadap harga promo aktif.
 */
export function computeDiscountPct(
  priceIdr: number,
  originalPriceIdr?: number | null
): number | null {
  if (!originalPriceIdr || originalPriceIdr <= priceIdr || originalPriceIdr <= 0) {
    return null;
  }
  const pct = Math.round(((originalPriceIdr - priceIdr) / originalPriceIdr) * 100);
  return pct > 0 ? pct : null;
}

/**
 * Menghitung nominal penghematan (IDR) antara harga normal dengan harga promo aktif.
 */
export function computeSavingsIdr(
  priceIdr: number,
  originalPriceIdr?: number | null
): number | null {
  if (!originalPriceIdr || originalPriceIdr <= priceIdr || originalPriceIdr <= 0) {
    return null;
  }
  const savings = Math.round(originalPriceIdr - priceIdr);
  return savings > 0 ? savings : null;
}

/**
 * Mengembalikan rincian lengkap diskon & penghematan jika produk sedang promo.
 */
export function getDiscountBreakdown(
  priceIdr: number,
  originalPriceIdr?: number | null
): DiscountBreakdown | null {
  const discountPct = computeDiscountPct(priceIdr, originalPriceIdr);
  const savingsIdr = computeSavingsIdr(priceIdr, originalPriceIdr);
  if (!discountPct || !savingsIdr || !originalPriceIdr) {
    return null;
  }
  return {
    originalPriceIdr: Math.round(originalPriceIdr),
    priceIdr: Math.round(priceIdr),
    savingsIdr,
    discountPct,
  };
}

/**
 * Menghitung ringkasan harga sekali beli (lifetime) tanpa biaya platform tambahan.
 */
export function calculateLifetimeOrderTotal(unitPriceIdr: number): OrderPricingBreakdown {
  const safePrice = Math.max(0, Math.round(unitPriceIdr));
  return {
    subtotalIdr: safePrice,
    platformFeeIdr: 0,
    totalIdr: safePrice,
  };
}
