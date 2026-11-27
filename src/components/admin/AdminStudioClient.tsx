"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  FileUp,
  PackagePlus,
  Receipt,
  RefreshCw,
  ShieldAlert,
  Star,
  Store,
} from "lucide-react";
import type { AdminOverviewPayload } from "@/application/admin";
import { formatIdr } from "@/domain/pricing";
import { STRATEGY_CATEGORIES } from "@/shared/brand";
import { ORDER_STATUS_VISUALS, PAYMENT_METHOD_LABELS } from "@/theme/theme";

type AdminTabId = "catalog" | "publish" | "orders";

interface AdminStudioClientProps {
  data: AdminOverviewPayload;
}

const ADMIN_TABS: { id: AdminTabId; label: string }[] = [
  { id: "catalog", label: "Katalog & Rilis .EX5" },
  { id: "publish", label: "Terbitkan EA Baru" },
  { id: "orders", label: "Riwayat Transaksi" },
];

export function AdminStudioClient({ data }: AdminStudioClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabId>("catalog");
  const [uploadStatus, setUploadStatus] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);

  const [releaseTarget, setReleaseTarget] = useState<{
    id: string;
    name: string;
    currentVersion: string;
  } | null>(null);
  const releaseDialogRef = useRef<HTMLDialogElement | null>(null);
  const [releaseFeedback, setReleaseFeedback] = useState<string | null>(null);
  const [pushingRelease, setPushingRelease] = useState(false);

  useEffect(() => {
    const dialog = releaseDialogRef.current;
    if (!dialog) return;
    if (releaseTarget && !dialog.open) dialog.showModal();
    else if (!releaseTarget && dialog.open) dialog.close();
  }, [releaseTarget]);

  async function handlePublishProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setUploadStatus(null);
    setUploading(true);
    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setUploadStatus({
          type: "err",
          text: json.error || "Gagal menerbitkan Expert Advisor MT5 (.ex5).",
        });
        return;
      }
      setUploadStatus({
        type: "ok",
        text: `Berhasil menerbitkan "${json.product.name}" • ${json.inspection.detectedFormat} • SHA-256: ${json.inspection.sha256.slice(0, 18)}…`,
      });
      form.reset();
      router.refresh();
    } catch {
      setUploadStatus({
        type: "err",
        text: "Terjadi gangguan jaringan saat mengunggah berkas .ex5.",
      });
    } finally {
      setUploading(false);
    }
  }

  async function handlePushRelease(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!releaseTarget) return;
    setReleaseFeedback(null);
    setPushingRelease(true);
    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch(`/api/admin/products/${releaseTarget.id}/releases`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setReleaseFeedback(json.error || "Gagal mengunggah rilis pembaruan .ex5.");
        return;
      }
      setReleaseTarget(null);
      router.refresh();
    } finally {
      setPushingRelease(false);
    }
  }

  async function toggleProductFlag(
    productId: string,
    patch: { isPublished?: boolean; isFeatured?: boolean }
  ) {
    await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    router.refresh();
  }

  async function updateOrderStatus(
    orderId: string,
    status: "PAID" | "FAILED" | "REFUNDED"
  ) {
    await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* KPI Studio */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: "Total Penjualan",
            val: formatIdr(data.metrics.totalRevenueIdr),
            tone: "text-[#C8F970]",
          },
          {
            label: "EA MT5 Terbit",
            val: String(data.metrics.totalProducts),
            tone: "text-[#F4F6F4]",
          },
          {
            label: "Transaksi Lunas",
            val: String(data.metrics.totalOrders),
            tone: "text-[#F4F6F4]",
          },
          {
            label: "Total Unduhan .EX5",
            val: String(data.metrics.totalDownloads),
            tone: "text-[#C3C8C2]",
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-[#1F231F] bg-[#101210] p-4"
          >
            <div className="text-xs text-[#8E958E]">{kpi.label}</div>
            <div
              className={`mt-1 break-words font-mono text-lg font-bold tabular-nums sm:text-xl ${kpi.tone}`}
            >
              {kpi.val}
            </div>
          </div>
        ))}
      </div>

      {/* Tab Navigasi Studio */}
      <div className="border-b border-[#1F231F]">
        <div
          role="tablist"
          aria-label="Bagian Studio NexaPip"
          className="nx-tablist gap-1"
        >
          {ADMIN_TABS.map((t) => {
            const selected = activeTab === t.id;
            return (
              <button
                key={t.id}
                id={`admin-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(t.id)}
                className={`nx-tab px-4 py-3 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                  selected ? "text-[#C8F970]" : "text-[#8E958E] hover:text-[#F4F6F4]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: KATALOG & RILIS .EX5 */}
      <div
        role="tabpanel"
        aria-labelledby="admin-tab-catalog"
        hidden={activeTab !== "catalog"}
      >
        <section className="rounded-2xl border border-[#1F231F] bg-[#101210] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#F4F6F4]">
                Katalog Produk .ex5 NexaPip ({data.products.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("publish")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8F970] px-3 py-1.5 text-xs font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
            >
              <PackagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              Terbitkan EA Baru
            </button>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Daftar produk Expert Advisor MT5"
            className="nx-table-wrapper mt-4"
          >
            <table className="nx-data-table nx-stackable text-left text-xs">
              <thead>
                <tr className="border-b border-[#1F231F] font-mono uppercase text-[#8E958E]">
                  <th scope="col" className="px-3 py-3">
                    Expert Advisor
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Versi .ex5
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Harga Lifetime
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Terjual
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F231F]">
                {data.products.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-[#161916]">
                    <th scope="row" className="px-3 py-3">
                      <Link
                        href={`/market/${p.slug}`}
                        className="font-semibold text-[#F4F6F4] transition-colors hover:text-[#C8F970]"
                      >
                        {p.name}
                      </Link>
                      <div className="break-all font-mono text-[11px] font-normal text-[#8E958E]">
                        /{p.slug}
                      </div>
                    </th>
                    <td data-label="Versi .ex5" className="px-3 py-3 font-mono">
                      <div className="text-[#C8F970]">v{p.latestVersion}</div>
                      <div className="text-[11px] text-[#8E958E]">
                        {(p.latestSizeBytes / 1024).toFixed(1)} KB •{" "}
                        {p.latestSha256 ? p.latestSha256.slice(0, 12) : "—"}…
                      </div>
                    </td>
                    <td
                      data-label="Harga Lifetime"
                      className="px-3 py-3 font-mono font-semibold tabular-nums text-[#F4F6F4]"
                    >
                      {formatIdr(p.priceIdr)}
                    </td>
                    <td
                      data-label="Terjual"
                      className="px-3 py-3 font-mono tabular-nums text-[#C3C8C2]"
                    >
                      {p.orderCount} pembelian
                    </td>
                    <td data-label="Status" className="px-3 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            toggleProductFlag(p.id, { isPublished: !p.isPublished })
                          }
                          className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
                            p.isPublished
                              ? "border-[#C8F970]/40 bg-[#141D0B] text-[#C8F970]"
                              : "border-[#2D332C] bg-[#161916] text-[#8E958E]"
                          }`}
                        >
                          {p.isPublished ? "● Tayang" : "○ Draf"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleProductFlag(p.id, { isFeatured: !p.isFeatured })
                          }
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] ${
                            p.isFeatured
                              ? "border-amber-400/45 bg-[#261E07] text-amber-300"
                              : "border-[#2D332C] bg-[#161916] text-[#8E958E]"
                          }`}
                        >
                          <Star className="h-2.5 w-2.5" aria-hidden="true" />
                          {p.isFeatured ? "Unggulan" : "Standar"}
                        </button>
                      </div>
                    </td>
                    <td data-label="Aksi" className="px-3 py-3 sm:text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setReleaseTarget({
                            id: p.id,
                            name: p.name,
                            currentVersion: p.latestVersion,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-[#C8F970]/40 bg-[#141D0B] px-2.5 py-1 text-[11px] font-medium text-[#C8F970] transition-colors hover:bg-[#1D2A10]"
                      >
                        <RefreshCw className="h-3 w-3 shrink-0" aria-hidden="true" />
                        Unggah Versi Baru
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* TAB 2: TERBITKAN EA BARU */}
      <div
        role="tabpanel"
        aria-labelledby="admin-tab-publish"
        hidden={activeTab !== "publish"}
      >
        <section className="rounded-2xl border border-[#2D332C] bg-[#101210] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F231F] pb-4">
            <div className="flex items-start gap-2.5">
              <PackagePlus
                className="mt-0.5 h-5 w-5 shrink-0 text-[#C8F970]"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-base font-bold text-[#F4F6F4]">
                  Terbitkan Expert Advisor MetaTrader 5 (.ex5)
                </h2>
                <p className="text-xs text-[#8E958E]">
                  Unggah biner kompilasi MetaEditor 5 dengan harga sekali beli (lifetime).
                  Berkas .ex4 &amp; .mq5 otomatis ditolak.
                </p>
              </div>
            </div>
            <span className="rounded border border-[#C8F970]/40 bg-[#141D0B] px-2.5 py-1 font-mono text-[11px] text-[#C8F970]">
              SHA-256 OTOMATIS
            </span>
          </div>

          <form onSubmit={handlePublishProduct} className="mt-5 space-y-5">
            <div className="rounded-xl border border-dashed border-[#C8F970]/55 bg-[#0B0C0B] p-4">
              <label
                htmlFor="full-ex5-file"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C8F970]"
              >
                <FileUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                Berkas Biner MetaTrader 5 (.ex5) *
              </label>
              <p className="mt-1 text-xs text-[#8E958E]">
                Tersimpan aman di brankas privat dan terbuka otomatis bagi pembeli lunas.
              </p>
              <input
                id="full-ex5-file"
                name="ex5File"
                type="file"
                accept=".ex5"
                required
                className="mt-3 block w-full text-xs text-[#C3C8C2] file:mr-3 file:rounded-md file:border-0 file:bg-[#C8F970] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#090A09] hover:file:bg-[#D7FB94]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="ea-name" className="block text-xs font-medium text-[#C3C8C2]">
                  Nama EA *
                </label>
                <input
                  id="ea-name"
                  name="name"
                  type="text"
                  required
                  minLength={3}
                  placeholder="Nusantara Gold Sniper MT5"
                  className="nx-input mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] placeholder:text-[#7E857E]"
                />
              </div>
              <div>
                <label htmlFor="ea-slug" className="block text-xs font-medium text-[#C3C8C2]">
                  Slug URL *
                </label>
                <input
                  id="ea-slug"
                  name="slug"
                  type="text"
                  required
                  pattern="[a-z0-9-]+"
                  placeholder="nusantara-gold-sniper-mt5"
                  className="nx-input mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 font-mono text-sm text-[#F4F6F4] placeholder:text-[#7E857E]"
                />
              </div>
              <div>
                <label htmlFor="ea-cat" className="block text-xs font-medium text-[#C3C8C2]">
                  Kategori Strategi *
                </label>
                <select
                  id="ea-cat"
                  name="category"
                  defaultValue="GOLD_XAUUSD"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4]"
                >
                  {STRATEGY_CATEGORIES.filter((c) => c.id !== "ALL").map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="ea-code" className="block text-xs font-medium text-[#C3C8C2]">
                    Emblem *
                  </label>
                  <input
                    id="ea-code"
                    name="emblemCode"
                    type="text"
                    required
                    maxLength={4}
                    defaultValue="NP5"
                    className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 font-mono text-sm uppercase text-[#F4F6F4]"
                  />
                </div>
                <div>
                  <label htmlFor="ea-accent" className="block text-xs font-medium text-[#C3C8C2]">
                    Aksen
                  </label>
                  <select
                    id="ea-accent"
                    name="emblemAccent"
                    defaultValue="gold"
                    className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-2.5 py-2 text-sm text-[#F4F6F4]"
                  >
                    <option value="gold">Emas</option>
                    <option value="emerald">Lime</option>
                    <option value="cyan">Mint</option>
                    <option value="slate">Abu</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div>
                <label htmlFor="ea-price" className="block text-xs font-medium text-[#C3C8C2]">
                  Harga Sekali Beli / Lifetime (Rp) *
                </label>
                <input
                  id="ea-price"
                  name="priceIdr"
                  type="number"
                  required
                  min={50000}
                  step={10000}
                  defaultValue={3990000}
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 font-mono text-sm text-[#C8F970]"
                />
              </div>
              <div>
                <label htmlFor="ea-symbols" className="block text-xs font-medium text-[#C3C8C2]">
                  Simbol (pisahkan koma) *
                </label>
                <input
                  id="ea-symbols"
                  name="symbols"
                  type="text"
                  required
                  defaultValue="XAUUSD, EURUSD"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 font-mono text-sm text-[#F4F6F4]"
                />
              </div>
              <div>
                <label htmlFor="ea-tf" className="block text-xs font-medium text-[#C3C8C2]">
                  Timeframe *
                </label>
                <input
                  id="ea-tf"
                  name="timeframes"
                  type="text"
                  required
                  defaultValue="M15, H1"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 font-mono text-sm text-[#F4F6F4]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ea-tagline" className="block text-xs font-medium text-[#C3C8C2]">
                Tagline Singkat *
              </label>
              <input
                id="ea-tagline"
                name="tagline"
                type="text"
                required
                minLength={10}
                placeholder="Mesin breakout XAUUSD rendah drawdown untuk akun ECN MT5."
                className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] placeholder:text-[#7E857E]"
              />
            </div>

            <div>
              <label htmlFor="ea-checkout-url" className="block text-xs font-medium text-[#C3C8C2]">
                Link Pembayaran Mayar (Opsional • https://nexapip.myr.id/catalog/...)
              </label>
              <input
                id="ea-checkout-url"
                name="checkoutUrl"
                type="url"
                placeholder="https://nexapip.myr.id/catalog/produk-anda"
                className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 font-mono text-sm text-[#F4F6F4] placeholder:text-[#7E857E]"
              />
            </div>

            <div>
              <label htmlFor="ea-desc" className="block text-xs font-medium text-[#C3C8C2]">
                Deskripsi Strategi Lengkap *
              </label>
              <textarea
                id="ea-desc"
                name="description"
                rows={3}
                required
                minLength={20}
                placeholder="Jelaskan logika entri, kontrol risiko, filter spread, dan spesifikasi broker..."
                className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] placeholder:text-[#7E857E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              <div>
                <label htmlFor="m-ver" className="block text-xs text-[#8E958E]">
                  Versi
                </label>
                <input
                  id="m-ver"
                  name="version"
                  defaultValue="1.0.0"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-2.5 py-1.5 font-mono text-xs text-[#F4F6F4]"
                />
              </div>
              <div>
                <label htmlFor="m-np" className="block text-xs text-[#8E958E]">
                  Profit %
                </label>
                <input
                  id="m-np"
                  name="netProfitPct"
                  type="number"
                  step="0.1"
                  defaultValue="184.5"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-2.5 py-1.5 font-mono text-xs text-[#C8F970]"
                />
              </div>
              <div>
                <label htmlFor="m-dd" className="block text-xs text-[#8E958E]">
                  Max DD %
                </label>
                <input
                  id="m-dd"
                  name="maxDrawdownPct"
                  type="number"
                  step="0.1"
                  defaultValue="6.2"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-2.5 py-1.5 font-mono text-xs text-amber-300"
                />
              </div>
              <div>
                <label htmlFor="m-pf" className="block text-xs text-[#8E958E]">
                  Profit Factor
                </label>
                <input
                  id="m-pf"
                  name="profitFactor"
                  type="number"
                  step="0.01"
                  defaultValue="2.24"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-2.5 py-1.5 font-mono text-xs text-[#F4F6F4]"
                />
              </div>
              <div>
                <label htmlFor="m-wr" className="block text-xs text-[#8E958E]">
                  Win Rate %
                </label>
                <input
                  id="m-wr"
                  name="winRatePct"
                  type="number"
                  step="0.1"
                  defaultValue="67.5"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-2.5 py-1.5 font-mono text-xs text-[#F4F6F4]"
                />
              </div>
              <div>
                <label htmlFor="m-sh" className="block text-xs text-[#8E958E]">
                  Sharpe
                </label>
                <input
                  id="m-sh"
                  name="sharpeRatio"
                  type="number"
                  step="0.01"
                  defaultValue="2.80"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-2.5 py-1.5 font-mono text-xs text-[#F4F6F4]"
                />
              </div>
              <div>
                <label htmlFor="m-tr" className="block text-xs text-[#8E958E]">
                  Transaksi
                </label>
                <input
                  id="m-tr"
                  name="totalTrades"
                  type="number"
                  defaultValue="780"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-2.5 py-1.5 font-mono text-xs text-[#F4F6F4]"
                />
              </div>
            </div>

            <input type="hidden" name="minDepositIdr" value="5000000" />
            <input type="hidden" name="recoveryFactor" value="6.4" />
            <input
              type="hidden"
              name="changelog"
              value="Rilis perdana Expert Advisor MetaTrader 5 (.ex5) di NexaPip."
            />

            {uploadStatus && (
              <div
                role="status"
                className={`flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                  uploadStatus.type === "ok"
                    ? "border-[#C8F970]/45 bg-[#141D0B] text-[#C8F970]"
                    : "border-red-400/45 bg-[#2B1012] text-red-300"
                }`}
              >
                {uploadStatus.type === "ok" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span className="min-w-0 break-words font-mono">{uploadStatus.text}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[#C3C8C2]">
                <input type="checkbox" name="isFeatured" value="true" />
                Tampilkan EA ini di Beranda &amp; Rak Unggulan Katalog
              </label>
              <button
                type="submit"
                disabled={uploading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C8F970] px-5 py-2.5 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94] disabled:opacity-50"
              >
                <FileUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                {uploading ? "Memvalidasi & Menyimpan .ex5..." : "Terbitkan EA ke NexaPip"}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* TAB 3: RIWAYAT TRANSAKSI */}
      <div
        role="tabpanel"
        aria-labelledby="admin-tab-orders"
        hidden={activeTab !== "orders"}
      >
        <section className="rounded-2xl border border-[#1F231F] bg-[#101210] p-5">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 shrink-0 text-[#C8F970]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#F4F6F4]">
              Riwayat Transaksi Marketplace ({data.orders.length})
            </h2>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Tabel riwayat transaksi marketplace NexaPip"
            className="nx-table-wrapper mt-4"
          >
            <table className="nx-data-table nx-stackable text-left text-xs">
              <thead>
                <tr className="border-b border-[#1F231F] font-mono uppercase text-[#8E958E]">
                  <th scope="col" className="px-3 py-3">
                    No. Pesanan
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Pembeli
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Expert Advisor
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Pembayaran
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Total
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F231F]">
                {data.orders.map((o) => {
                  const st = ORDER_STATUS_VISUALS[o.status] ?? ORDER_STATUS_VISUALS.PAID;
                  return (
                    <tr key={o.id} className="transition-colors hover:bg-[#161916]">
                      <th
                        scope="row"
                        className="px-3 py-3 font-mono font-semibold text-[#F4F6F4]"
                      >
                        {o.orderNumber}
                        <div className="text-[11px] font-normal text-[#8E958E]">
                          {new Date(o.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                      </th>
                      <td data-label="Pembeli" className="px-3 py-3">
                        <div className="font-medium text-[#F4F6F4]">{o.buyerName}</div>
                        <div className="break-all font-mono text-[11px] text-[#8E958E]">
                          {o.buyerEmail}
                        </div>
                      </td>
                      <td data-label="Expert Advisor" className="px-3 py-3">
                        <Link
                          href={`/market/${o.productSlug}`}
                          className="font-medium text-[#F4F6F4] hover:text-[#C8F970]"
                        >
                          {o.productName}
                        </Link>
                      </td>
                      <td data-label="Pembayaran" className="px-3 py-3 text-[#C3C8C2]">
                        <div>{PAYMENT_METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod}</div>
                        <div className="font-mono text-[11px] text-[#8E958E]">
                          {o.paymentProvider}
                        </div>
                      </td>
                      <td
                        data-label="Total"
                        className="px-3 py-3 font-mono font-semibold tabular-nums text-[#C8F970]"
                      >
                        {formatIdr(o.amountIdr)}
                      </td>
                      <td data-label="Status" className="px-3 py-3 sm:text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] ${st.className}`}
                          >
                            <span aria-hidden="true">{st.symbol}</span>
                            {st.label}
                          </span>
                          {o.status === "PENDING" && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(o.id, "PAID")}
                                className="rounded border border-[#C8F970]/50 bg-[#141D0B] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#C8F970] transition-colors hover:bg-[#C8F970] hover:text-[#090A09]"
                              >
                                Konfirmasi Lunas
                              </button>
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(o.id, "FAILED")}
                                className="rounded border border-red-400/40 bg-[#2B1012] px-2 py-0.5 font-mono text-[11px] text-red-300 transition-colors hover:border-red-300"
                              >
                                Tolak
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Dialog Native Unggah Versi .ex5 Baru */}
      <dialog
        ref={releaseDialogRef}
        aria-labelledby="release-dialog-title"
        onClose={() => {
          setReleaseTarget(null);
          setReleaseFeedback(null);
        }}
        className="m-auto w-[min(92vw,520px)] rounded-xl border border-[#2D332C] bg-[#101210] p-6 text-[#F4F6F4] shadow-2xl"
      >
        {releaseTarget && (
          <form onSubmit={handlePushRelease} className="space-y-4">
            <div>
              <h2 id="release-dialog-title" className="text-base font-bold text-[#F4F6F4]">
                Unggah Build .ex5 Baru — {releaseTarget.name}
              </h2>
              <p className="mt-0.5 font-mono text-xs text-[#8E958E]">
                Versi aktif saat ini: v{releaseTarget.currentVersion}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="rel-ver" className="block text-xs font-medium text-[#C3C8C2]">
                  Versi Baru *
                </label>
                <input
                  id="rel-ver"
                  name="version"
                  required
                  placeholder="2.5.0"
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 font-mono text-sm text-[#F4F6F4] placeholder:text-[#7E857E]"
                />
              </div>
              <div>
                <label
                  htmlFor="rel-build"
                  className="block text-xs font-medium text-[#C3C8C2]"
                >
                  MT5 Build Minimum
                </label>
                <input
                  id="rel-build"
                  name="mt5MinBuild"
                  type="number"
                  defaultValue={4260}
                  className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 font-mono text-sm text-[#F4F6F4]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rel-file" className="block text-xs font-medium text-[#C3C8C2]">
                Berkas Kompilasi .ex5 *
              </label>
              <input
                id="rel-file"
                name="ex5File"
                type="file"
                accept=".ex5"
                required
                className="mt-1 block w-full text-xs text-[#C3C8C2] file:mr-3 file:rounded-md file:border-0 file:bg-[#C8F970] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#090A09] hover:file:bg-[#D7FB94]"
              />
            </div>

            <div>
              <label htmlFor="rel-log" className="block text-xs font-medium text-[#C3C8C2]">
                Catatan Rilis (Changelog) *
              </label>
              <textarea
                id="rel-log"
                name="changelog"
                required
                rows={3}
                placeholder="Jelaskan peningkatan performa atau penyesuaian build MT5 terbaru..."
                className="mt-1 w-full rounded-lg border border-[#2D332C] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] placeholder:text-[#7E857E]"
              />
            </div>

            {releaseFeedback && (
              <p
                role="alert"
                className="rounded border border-red-400/45 bg-[#2B1012] px-3 py-2 text-xs text-red-300"
              >
                {releaseFeedback}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setReleaseTarget(null)}
                className="rounded-md border border-[#2D332C] bg-[#161916] px-4 py-2 text-xs font-semibold text-[#F4F6F4] transition-colors hover:bg-[#1D211D]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pushingRelease}
                className="rounded-md bg-[#C8F970] px-4 py-2 text-xs font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94] disabled:opacity-50"
              >
                {pushingRelease ? "Mengunggah..." : "Terbitkan Pembaruan .ex5"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
