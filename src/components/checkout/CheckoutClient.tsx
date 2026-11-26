"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Download,
  FolderDown,
  Infinity as InfinityIcon,
  Lock,
} from "lucide-react";
import { formatIdr } from "@/domain/pricing";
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
  const [paymentProvider, setPaymentProvider] = useState<
    "midtrans" | "sandbox" | "stripe"
  >("midtrans");
  const [paymentMethod, setPaymentMethod] = useState<
    "ewallet" | "virtual_account" | "card" | "crypto_usdt"
  >("ewallet");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [completed, setCompleted] = useState<{
    orderNumber: string;
    paymentReference: string;
    amountIdr: number;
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
        setError(data.error || "Checkout tidak dapat diselesaikan.");
        return;
      }
      setCompleted(data);
    } catch {
      setError("Terjadi gangguan jaringan saat memproses pembayaran.");
    } finally {
      setLoading(false);
    }
  }

  if (alreadyOwned && !completed) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#C8F970]/45 bg-[#101210] p-6 sm:p-8">
        <div className="flex items-start gap-3 text-[#C8F970]">
          <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs uppercase tracking-wider">
              Kepemilikan Permanen Aktif
            </p>
            <h1 className="text-xl font-bold text-[#F4F6F4]">
              {product.name} Sudah Ada di Koleksi Saya
            </h1>
          </div>
        </div>
        <p className="mt-3 text-sm text-[#C3C8C2]">
          Anda sudah membeli Expert Advisor ini sebelumnya dengan skema Lifetime. Tidak
          perlu membayar ulang—unduh berkas <code className="font-mono text-[#C8F970]">.ex5</code>{" "}
          terbaru kapan saja.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {product.latestReleaseId && (
            <a
              href={`/api/downloads/${product.latestReleaseId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C8F970] px-5 py-2.5 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Unduh .ex5 (v{product.latestVersion})
            </a>
          )}
          <Link
            href="/library"
            className="inline-flex items-center gap-2 rounded-xl border border-[#2D332C] bg-[#161916] px-5 py-2.5 text-sm font-semibold text-[#F4F6F4] transition-colors hover:border-[#C8F970]/45"
          >
            <FolderDown className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
            Buka Koleksi Saya
          </Link>
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#C8F970]/45 bg-[#101210] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start gap-3 text-[#C8F970]">
          <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#C8F970]">
              Pembayaran Lunas • {completed.orderNumber}
            </p>
            <h1 className="text-xl font-bold text-[#F4F6F4]">
              {product.name} Kini Milik Anda Selamanya
            </h1>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#C3C8C2]">{completed.message}</p>

        <div className="mt-6 rounded-xl border border-[#1F231F] bg-[#0B0C0B] p-4 font-mono text-xs">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div>
              <span className="block text-[11px] text-[#8E958E]">Nomor Pesanan</span>
              <span className="font-semibold text-[#F4F6F4]">{completed.orderNumber}</span>
            </div>
            <div>
              <span className="block text-[11px] text-[#8E958E]">Total Dibayar</span>
              <span className="font-semibold text-[#C8F970]">
                {formatIdr(completed.amountIdr)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-[#8E958E]">Referensi</span>
              <span className="break-all text-[#C3C8C2]">
                {completed.paymentReference}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {completed.latestReleaseId && (
            <a
              href={`/api/downloads/${completed.latestReleaseId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C8F970] px-5 py-2.5 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              Unduh .ex5 (v{completed.latestVersion})
            </a>
          )}
          {completed.latestReleaseId && completed.hasPreset && (
            <a
              href={`/api/downloads/preset/${completed.latestReleaseId}`}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C8F970]/40 bg-[#141D0B] px-4 py-2.5 text-sm font-semibold text-[#C8F970] transition-colors hover:bg-[#1D2A10]"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              Unduh Preset .SET
            </a>
          )}
          <Link
            href="/library"
            className="inline-flex items-center gap-2 rounded-xl border border-[#2D332C] bg-[#161916] px-5 py-2.5 text-sm font-semibold text-[#F4F6F4] transition-colors hover:border-[#C8F970]/45"
          >
            <FolderDown className="h-4 w-4 shrink-0 text-[#C8F970]" aria-hidden="true" />
            Buka Koleksi Saya
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleCheckout} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Kiri: Detail Kepemilikan & Metode Pembayaran */}
      <div className="space-y-6 lg:col-span-7">
        {/* Langkah 1: Paket Tunggal Lifetime */}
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
                terbaru (v{product.latestVersion}), preset resmi{" "}
                <code className="font-mono text-[#C8F970]">.set</code>, serta akses
                pembaruan versi gratis di Koleksi Saya.
              </p>
            </div>
            <div className="shrink-0 font-mono text-lg font-extrabold tabular-nums text-[#C8F970]">
              {formatIdr(product.priceIdr)}
            </div>
          </div>
        </section>

        {/* Langkah 2: Gateway & Metode Pembayaran Indonesia */}
        <section className="rounded-xl border border-[#1F231F] bg-[#101210] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#F4F6F4]">
              2. Gateway &amp; Metode Pembayaran Indonesia
            </h2>
            <span className="rounded border border-[#C8F970]/40 bg-[#141D0B] px-2 py-0.5 font-mono text-[11px] text-[#C8F970]">
              SIAP TRANSAKSI
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="gw-select"
                className="block text-xs font-medium text-[#C3C8C2]"
              >
                Gateway Pembayaran
              </label>
              <select
                id="gw-select"
                value={paymentProvider}
                onChange={(e) =>
                  setPaymentProvider(e.target.value as typeof paymentProvider)
                }
                className="mt-1.5 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] focus:border-[#C8F970] focus:outline-none"
              >
                <option value="midtrans">Midtrans Indonesia (QRIS / VA / E-Wallet)</option>
                <option value="sandbox">Simulator Instan NexaPip (Mode Lokal)</option>
                <option value="stripe">Kartu Internasional (Adapter Stripe)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pm-select"
                className="block text-xs font-medium text-[#C3C8C2]"
              >
                Metode Pembayaran
              </label>
              <select
                id="pm-select"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as typeof paymentMethod)
                }
                className="mt-1.5 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] focus:border-[#C8F970] focus:outline-none"
              >
                <option value="ewallet">
                  QRIS / E-Wallet (GoPay, OVO, DANA, ShopeePay)
                </option>
                <option value="virtual_account">
                  Virtual Account Bank (BCA, Mandiri, BNI, BRI)
                </option>
                <option value="card">Kartu Debit / Kredit (Visa, Mastercard, GPN)</option>
                <option value="crypto_usdt">USDT (TRC-20 / ERC-20)</option>
              </select>
            </div>
          </div>
        </section>
      </div>

      {/* Kanan: Ringkasan Pesanan Sticky */}
      <aside className="lg:col-span-5">
        <div className="sticky top-24 rounded-2xl border border-[#1F231F] bg-[#101210] p-5 sm:p-6">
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
            <div className="flex items-center justify-between gap-2 text-[#C3C8C2]">
              <dt className="shrink-0">Biaya Platform</dt>
              <dd className="font-mono text-xs text-[#C8F970]">Rp 0</dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F231F] pt-3 text-base font-bold text-[#F4F6F4]">
              <dt>Total Pembayaran</dt>
              <dd className="font-mono text-xl tabular-nums text-[#C8F970]">
                {formatIdr(product.priceIdr)}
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
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8F970] px-5 py-3 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94] disabled:opacity-50"
          >
            <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {loading
                ? "Memproses Pembayaran..."
                : `Bayar Sekarang — ${formatIdr(product.priceIdr)}`}
            </span>
          </button>

          <div className="mt-4 flex items-start gap-2 text-xs text-[#8E958E]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8F970]" aria-hidden="true" />
            <span>
              Begitu pembayaran lunas, berkas <code className="font-mono">.ex5</code> dan
              preset <code className="font-mono">.set</code> langsung terbuka permanen di
              halaman Koleksi Saya.
            </span>
          </div>
        </div>
      </aside>
    </form>
  );
}
