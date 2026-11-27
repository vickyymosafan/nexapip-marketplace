import type { OrderStatus } from "@/domain/types";
import { PRIMITIVE_TOKENS } from "@/tokens/tokens";

export interface StatusVisual {
  label: string;
  symbol: string;
  className: string;
}

/**
 * Penyajian status tidak pernah mengandalkan warna saja:
 * memadukan simbol berbeda, label teks eksplisit, border tajam, dan kontras WCAG AA.
 */
export const ORDER_STATUS_VISUALS: Record<OrderStatus, StatusVisual> = {
  PAID: {
    label: "Lunas",
    symbol: "✓",
    className: "border-[#C8F970]/40 bg-[#141D0B] text-[#C8F970]",
  },
  PENDING: {
    label: "Menunggu",
    symbol: "…",
    className: "border-amber-400/40 bg-[#261E07] text-amber-300",
  },
  FAILED: {
    label: "Gagal",
    symbol: "✕",
    className: "border-red-400/45 bg-[#2B1012] text-red-300",
  },
  REFUNDED: {
    label: "Dikembalikan",
    symbol: "↩",
    className: "border-[#343B33] bg-[#161916] text-[#C3C8C2]",
  },
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  mayar_checkout: "Mayar Checkout (nexapip.myr.id)",
  ewallet: "QRIS / E-Wallet",
  virtual_account: "Virtual Account Bank",
  card: "Kartu Debit / Kredit",
  crypto_usdt: "USDT",
};

export const EMBLEM_ACCENT_STYLES: Record<
  string,
  { stroke: string; text: string }
> = {
  emerald: {
    stroke: PRIMITIVE_TOKENS.lime400,
    text: "text-[#C8F970]",
  },
  gold: {
    stroke: PRIMITIVE_TOKENS.amber400,
    text: "text-amber-300",
  },
  cyan: {
    stroke: PRIMITIVE_TOKENS.mint400,
    text: "text-[#86EFAC]",
  },
  slate: {
    stroke: PRIMITIVE_TOKENS.ash300,
    text: "text-[#F4F6F4]",
  },
};
