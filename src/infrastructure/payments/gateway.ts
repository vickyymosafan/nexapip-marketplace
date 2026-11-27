import crypto from "node:crypto";
import { normalizeCheckoutUrl } from "@/domain/checkoutUrl";

export interface PaymentIntentInput {
  orderNumber: string;
  amountIdr: number;
  currency: string;
  provider: "mayar" | "midtrans" | "stripe";
  method: "mayar_checkout" | "ewallet" | "virtual_account" | "card" | "crypto_usdt";
  buyerEmail: string;
  productName: string;
  checkoutUrl: string | null;
}

export interface PaymentIntentResult {
  approved: false;
  requiresExternalCheckout: true;
  providerUsed: string;
  paymentReference: string;
  redirectUrl: string | null;
  message: string;
}

/**
 * Inisialisasi pembayaran real NexaPip via Mayar (nexapip.myr.id).
 * Tidak pernah meluluskan pesanan secara instan atau fiktif tanpa verifikasi pembayaran masuk.
 */
export async function processMarketplacePayment(
  input: PaymentIntentInput
): Promise<PaymentIntentResult> {
  const safeUrl = normalizeCheckoutUrl(input.checkoutUrl);
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();

  return {
    approved: false,
    requiresExternalCheckout: true,
    providerUsed: safeUrl ? "mayar" : input.provider,
    paymentReference: `MYR-${suffix}`,
    redirectUrl: safeUrl,
    message: safeUrl
      ? `Silakan selesaikan pembayaran ${input.productName} di halaman resmi Mayar (nexapip.myr.id). Berkas .ex5 di Koleksi Saya aktif setelah pembayaran diverifikasi.`
      : `Pesanan ${input.orderNumber} tercatat dengan status Menunggu Pembayaran.`,
  };
}
