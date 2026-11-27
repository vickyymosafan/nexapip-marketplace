"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  ExternalLink,
  FolderDown,
  Infinity as InfinityIcon,
  Lock,
} from "lucide-react";
import { formatIdr, getDiscountBreakdown } from "@/domain/pricing";
import { PriceDiscountPanel, PromoTopStrip } from "@/components/market/DiscountUi";
import { EaEmblem } from "@/components/market/EaEmblem";
import { BrandMark } from "@/components/layout/BrandMark";

interface CheckoutClientProps {
  product: {
    id: string;
    slug: string;
    name: string;
    tagline: string;
    emblemCode: string;
    emblemAccent: string;
    priceIdr: number;
    originalPriceIdr: number | null;
    checkoutUrl: string | null;
    latestVersion: string;
    latestReleaseId: string | null;
    hasPreset: boolean;
  };
  userEmail: string;
  alreadyOwned: boolean;
}

export function CheckoutClient({
  product,
  userEmail,
  alreadyOwned,
}: CheckoutClientProps) {
  const promo = getDiscountBreakdown(product.priceIdr, product.originalPriceIdr);
  const [paymentProvider] = useState<"mayar" | "midtrans" | "stripe">("mayar");
  const [paymentMethod, setPaymentMethod] = useState<
    "mayar_checkout" | "ewallet" | "virtual_account" | "card"
  >("mayar_checkout");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pendingOrder, setPendingOrder] = useState<{
    orderNumber: string;
    paymentReference: string;
    amountIdr: number;
    status: "PENDING" | "PAID";
    checkoutUrl: string | null;
    latestReleaseId: string | null;
    latestVersion: string;
    hasPreset: boolean;
    message: string;
  } | null>(null);

  async function handleCheckout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          paymentProvider,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Pesanan tidak dapat dicatat.");
        return;
      }
      setPendingOrder(data);
      const targetUrl = data.checkoutUrl || product.checkoutUrl;
      if (data.status !== "PAID" && targetUrl) {
        window.open(targetUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setError("Terjadi gangguan jaringan saat menyiapkan halaman pembayaran Mayar.");
    } finally {
      setLoading(false);
    }
  }

  if (alreadyOwned || pendingOrder?.status === "PAID") {
    const releaseId = pendingOrder?.latestReleaseId ?? product.latestReleaseId;
    const version = pendingOrder?.latestVersion ?? product.latestVersion;
    const presetReady = pendingOrder ? pendingOrder.hasPreset : product.hasPreset;

    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#C8F970]/45 bg-[#101210] p-6 sm:p-8">
        <div className="flex items-start gap-3 text-[#C8F970]">
          <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs uppercase tracking-wider">
              Kepemilikan Terverifikasi • Lunas
            </p>
            <h1 className="text-xl font-bold text-[#F4F6F4]">
              {product.name} Sudah Aktif di Koleksi Saya
            </h1>
          </div>
        </div>
        <p className="mt-3 text-sm text-[#C3C8C2]">
          Pembayaran Anda sudah terkonfirmasi lunas. Unduh berkas biner{" "}
          <code className="font-mono text-[#C8F970]">.ex5</code> serta preset{" "}
          <code className="font-mono text-[#C8F970]">.set</code> kapan saja.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {releaseId && (
            <a
              href={`/api/downloads/${releaseId}`}
              className="nx-spring-btn inline-flex items-center gap-2 rounded-xl bg-[#C8F970] px-5 py-2.5 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Unduh .ex5 (v{version})
            </a>
          )}
          {releaseId && presetReady && (
            <a
              href={`/api/downloads/preset/${releaseId}`}
              className="nx-spring-btn inline-flex items-center gap-2 rounded-xl border border-[#C8F970]/40 bg-[#141D0B] px-4 py-2.5 text-sm font-semibold text-[#C8F970] transition-colors hover:bg-[#1D2A10]"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              Unduh Preset .SET
            </a>
          )}
          <Link
            href="/library"
            className="nx-spring-btn inline-flex items-center gap-2 rounded-xl border border-[#2D332C] bg-[#161916] px-5 py-2.5 text-sm font-semibold text-[#F4F6F4] transition-colors hover:border-[#C8F970]/45"
          >
            <FolderDown className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
            Buka Koleksi Saya
          </Link>
        </div>
      </div>
    );
  }

  if (pendingOrder && pendingOrder.status === "PENDING") {
    const mayarUrl = pendingOrder.checkoutUrl || product.checkoutUrl;
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-amber-400/45 bg-[#101210] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start gap-3 text-amber-300">
          <Clock3 className="mt-0.5 h-7 w-7 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-amber-300">
              Menunggu Pembayaran • {pendingOrder.orderNumber}
            </p>
            <h1 className="text-xl font-bold text-[#F4F6F4]">
              Selesaikan Pembayaran {product.name} di Mayar
            </h1>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#C3C8C2]">
          {pendingOrder.message}
        </p>

        <div className="mt-6 rounded-xl border border-[#1F231F] bg-[#0B0C0B] p-4 font-mono text-xs">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div>
              <span className="block text-[11px] text-[#8E958E]">Nomor Pesanan</span>
              <span className="font-semibold text-[#F4F6F4]">
                {pendingOrder.orderNumber}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-[#8E958E]">Total Tagihan</span>
              <span className="font-semibold text-[#C8F970]">
                {formatIdr(pendingOrder.amountIdr)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-[#8E958E]">Status Akses .EX5</span>
              <span className="font-semibold text-amber-300">
                Terkunci hingga Lunas
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {mayarUrl && (
            <a
              href={mayarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nx-spring-btn inline-flex items-center gap-2 rounded-xl bg-[#C8F970] px-5 py-2.5 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
            >
              <span>Lanjutkan Bayar via Mayar</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          )}
          <Link
            href="/library"
            className="nx-spring-btn inline-flex items-center gap-2 rounded-xl border border-[#2D332C] bg-[#161916] px-5 py-2.5 text-sm font-semibold text-[#F4F6F4] transition-colors hover:border-[#C8F970]/45"
          >
            <FolderDown className="h-4 w-4 shrink-0 text-[#C8F970]" aria-hidden="true" />
            Cek Status di Koleksi Saya
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleCheckout} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Kiri: Detail Kepemilikan & Metode Pembayaran Resmi Mayar */}
      <div className="space-y-6 lg:col-span-7">
        <section className="rounded-xl border border-[#1F231F] bg-[#101210] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#F4F6F4]">
              1. Skema Kepemilikan Permanen (Lifetime)
            </h2>
            <span className="inline-flex items-center gap-1 rounded border border-[#C8F970]/40 bg-[#141D0B] px-2 py-0.5 font-mono text-[11px] text-[#C8F970]">
              <InfinityIcon className="h-3 w-3" aria-hidden="true" />
              SEKALI BELI
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C8F970]/50 bg-[#141D0B]/70 p-4">
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#F4F6F4]">
                Kepemilikan Penuh Selamanya — {product.name}
              </div>
              <p className="mt-1 text-xs text-[#C3C8C2]">
                Termasuk berkas biner <code className="font-mono text-[#C8F970]">.ex5</code>{" "}
                terbaru (v{product.latestVersion}) dan preset{" "}
                <code className="font-mono text-[#C8F970]">.set</code> yang terbuka di
                Koleksi Saya begitu pembayaran Mayar lunas diverifikasi.
              </p>
            </div>
            <PriceDiscountPanel
              priceIdr={product.priceIdr}
              originalPriceIdr={product.originalPriceIdr}
              size="sm"
              className="shrink-0"
            />
          </div>
        </section>

        <section className="rounded-xl border border-[#1F231F] bg-[#101210] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#F4F6F4]">
              2. Checkout Resmi Mayar Indonesia (nexapip.myr.id)
            </h2>
            <span className="rounded border border-[#C8F970]/40 bg-[#141D0B] px-2 py-0.5 font-mono text-[11px] text-[#C8F970]">
              VERIFIKASI REAL
            </span>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="pm-select"
                className="block text-xs font-medium text-[#C3C8C2]"
              >
                Pilihan Kanal Pembayaran
              </label>
              <select
                id="pm-select"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as typeof paymentMethod)
                }
                className="mt-1.5 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] focus:border-[#C8F970] focus:outline-none"
              >
                <option value="mayar_checkout">
                  Halaman Checkout Mayar Resmi (QRIS / VA / E-Wallet / Kartu)
                </option>
                <option value="ewallet">QRIS &amp; E-Wallet via Mayar</option>
                <option value="virtual_account">Virtual Account Bank via Mayar</option>
                <option value="card">Kartu Debit / Kredit via Mayar</option>
              </select>
            </div>

            {product.checkoutUrl && (
              <div className="rounded-xl border border-[#1F231F] bg-[#0B0C0B] p-3.5 text-xs text-[#C3C8C2]">
                <span className="block font-mono text-[11px] text-[#8E958E]">
                  Link Pembayaran Produk Terdaftar:
                </span>
                <a
                  href={product.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 break-all font-mono text-[#C8F970] underline decoration-[#C8F970]/40 underline-offset-4 hover:text-[#D7FB94]"
                >
                  <span>{product.checkoutUrl}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Kanan: Ringkasan Pesanan Sticky */}
      <aside className="lg:col-span-5">
        <div
          className={`sticky top-24 overflow-hidden rounded-2xl border bg-[#101210] p-5 sm:p-6 ${
            promo ? "border-[#384326]" : "border-[#1F231F]"
          }`}
        >
          <PromoTopStrip
            priceIdr={product.priceIdr}
            originalPriceIdr={product.originalPriceIdr}
            compact
            promoLabel="HARGA PROMO CHECKOUT"
          />

          <div className="flex items-start gap-3.5 border-b border-[#1F231F] pb-4">
            <EaEmblem code={product.emblemCode} accent={product.emblemAccent} size="md" />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#C8F970]">
                <BrandMark size={14} variant="mark" className="text-[#F4F6F4]" />
                NexaPip • Biner MT5 .EX5
              </span>
              <h2 className="text-base font-bold text-[#F4F6F4]">{product.name}</h2>
              <p className="text-xs text-[#8E958E]">Rilis v{product.latestVersion}</p>
            </div>
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-2 text-[#C3C8C2]">
              <dt className="shrink-0">Akun Pembeli</dt>
              <dd className="truncate font-mono text-xs text-[#F4F6F4]">{userEmail}</dd>
            </div>
            <div className="flex items-center justify-between gap-2 text-[#C3C8C2]">
              <dt className="shrink-0">Kepemilikan</dt>
              <dd className="text-right font-medium text-[#C8F970]">
                Sekali Beli (Lifetime)
              </dd>
            </div>
            {promo && (
              <>
                <div className="flex items-center justify-between gap-2 text-[#C3C8C2]">
                  <dt className="shrink-0">Harga Normal</dt>
                  <dd className="font-mono text-xs tabular-nums text-[#9BA39B]">
                    <del>{formatIdr(promo.originalPriceIdr)}</del>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 text-[#FCD34D]">
                  <dt className="shrink-0">Diskon Promo (-{promo.discountPct}%)</dt>
                  <dd className="font-mono text-xs font-bold tabular-nums">
                    -{formatIdr(promo.savingsIdr)}
                  </dd>
                </div>
              </>
            )}
            <div className="flex items-center justify-between gap-2 text-[#C3C8C2]">
              <dt className="shrink-0">Biaya Platform</dt>
              <dd className="font-mono text-xs text-[#C8F970]">Rp 0</dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F231F] pt-3 text-base font-bold text-[#F4F6F4]">
              <dt>Total Pembayaran</dt>
              <dd className="text-right font-mono tabular-nums">
                <span className="text-xl text-[#C8F970]">
                  {formatIdr(product.priceIdr)}
                </span>
                {promo && (
                  <span className="mt-0.5 block text-[11px] font-semibold text-[#FCD34D]">
                    Hemat {formatIdr(promo.savingsIdr)}
                  </span>
                )}
              </dd>
            </div>
          </dl>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-400/45 bg-[#2B1012] px-3 py-2 text-xs text-red-300"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="nx-spring-btn mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8F970] px-5 py-3 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94] disabled:opacity-50"
          >
            <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {loading
                ? "Menyiapkan Checkout Mayar..."
                : `Buat Pesanan & Bayar via Mayar`}
            </span>
          </button>

          <div className="mt-4 flex items-start gap-2 text-xs text-[#8E958E]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8F970]" aria-hidden="true" />
            <span>
              Membeli lewat halaman ini mencatat nomor pesanan berstatus{" "}
              <strong className="text-[#C3C8C2]">Menunggu</strong>. Berkas{" "}
              <code className="font-mono">.ex5</code> dan preset{" "}
              <code className="font-mono">.set</code> hanya terbuka setelah pembayaran Mayar
              Anda dikonfirmasi lunas.
            </span>
          </div>
        </div>
      </aside>
    </form>
  );
}
