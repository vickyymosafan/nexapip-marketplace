"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FileCode2,
  FolderDown,
  Infinity as InfinityIcon,
  Receipt,
} from "lucide-react";
import type { BuyerLibraryPayload } from "@/application/library";
import { formatIdr } from "@/domain/pricing";
import { CATEGORY_LABELS } from "@/shared/brand";
import { ORDER_STATUS_VISUALS, PAYMENT_METHOD_LABELS } from "@/theme/theme";
import { EaEmblem } from "@/components/market/EaEmblem";

interface LibraryClientProps {
  library: BuyerLibraryPayload;
}

export function LibraryClient({ library }: LibraryClientProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copySha(id: string, sha256: string) {
    await navigator.clipboard.writeText(sha256);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-8">
      {/* Strip Ringkasan Koleksi */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: "EA Dimiliki",
            val: `${library.summary.ownedCount} Robot`,
            tone: "text-[#C8F970]",
          },
          {
            label: "Total Pembelian",
            val: formatIdr(library.summary.totalSpentIdr),
            tone: "text-[#F4F6F4]",
          },
          {
            label: "Unduhan Tercatat",
            val: `${library.summary.downloadCount}x`,
            tone: "text-[#C3C8C2]",
          },
          {
            label: "Status Akses",
            val: "Permanen (Lifetime)",
            tone: "text-[#C8F970]",
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-[#1F231F] bg-[#101210] p-4"
          >
            <div className="text-xs text-[#8E958E]">{kpi.label}</div>
            <div
              className={`mt-1 font-mono text-base font-bold tabular-nums sm:text-lg ${kpi.tone}`}
            >
              {kpi.val}
            </div>
          </div>
        ))}
      </div>

      {/* Daftar Expert Advisor Milik Pembeli */}
      <section aria-labelledby="owned-eas-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FolderDown className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
            <h2 id="owned-eas-heading" className="text-base font-bold text-[#F4F6F4]">
              Berkas .EX5 &amp; Preset .SET Milik Anda ({library.ownedProducts.length})
            </h2>
          </div>
          <Link
            href="/market"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#C8F970] transition-colors hover:text-[#D7FB94]"
          >
            Tambah EA Lainnya
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {library.ownedProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#2D332C] bg-[#101210] p-10 text-center">
            <p className="text-base font-semibold text-[#F4F6F4]">
              Koleksi Expert Advisor Anda masih kosong.
            </p>
            <p className="mt-1 text-sm text-[#8E958E]">
              Jelajahi katalog NexaPip untuk memilih robot MetaTrader 5 (.ex5) sekali beli
              dengan kepemilikan permanen.
            </p>
            <Link
              href="/market"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C8F970] px-5 py-2.5 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
            >
              Jelajahi Katalog EA
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {library.ownedProducts.map((item) => (
              <article
                key={item.productId}
                className="flex flex-col justify-between rounded-2xl border border-[#1F231F] bg-[#101210] p-5 transition-colors hover:border-[#2D332C]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <EaEmblem
                        code={item.emblemCode}
                        accent={item.emblemAccent}
                        size="md"
                      />
                      <div className="min-w-0">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#C8F970]">
                          {CATEGORY_LABELS[item.category]}
                        </span>
                        <h3 className="truncate text-base font-bold text-[#F4F6F4]">
                          <Link
                            href={`/market/${item.slug}`}
                            className="transition-colors hover:text-[#C8F970]"
                          >
                            {item.name}
                          </Link>
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] text-[#8E958E]">
                          {item.symbols.join(", ")} • {item.timeframes.join("/")} • MT5
                          Build {item.mt5MinBuild}+
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#C8F970]/40 bg-[#141D0B] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#C8F970]">
                      <InfinityIcon className="h-3 w-3" aria-hidden="true" />
                      Lifetime
                    </span>
                  </div>

                  {item.latestRelease && (
                    <div className="mt-4 rounded-xl border border-[#1A1E1A] bg-[#0B0C0B] p-3.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#F4F6F4]">
                          <FileCode2
                            className="h-3.5 w-3.5 text-[#C8F970]"
                            aria-hidden="true"
                          />
                          {item.latestRelease.originalFilename}
                        </span>
                        <span className="text-[#8E958E]">
                          v{item.latestRelease.version} •{" "}
                          {(item.latestRelease.fileSizeBytes / 1024).toFixed(1)} KB
                        </span>
                      </div>
                      <p className="mt-1.5 text-[#8E958E]">
                        {item.latestRelease.changelog}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-2 rounded border border-[#1F231F] bg-[#101210] px-2.5 py-1.5 font-mono text-[11px]">
                        <span className="truncate text-[#8E958E]">
                          SHA-256:{" "}
                          <span className="text-[#C3C8C2]">
                            {item.latestRelease.sha256}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copySha(item.latestRelease!.id, item.latestRelease!.sha256)
                          }
                          aria-label={`Salin checksum SHA-256 ${item.name}`}
                          className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[#C8F970] transition-colors hover:bg-[#141D0B]"
                        >
                          {copiedId === item.latestRelease.id ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              Tersalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              Salin
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tombol Aksi Unduh */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#1A1E1A] pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.latestRelease && (
                      <a
                        href={`/api/downloads/${item.latestRelease.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8F970] px-3.5 py-2 text-xs font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Unduh .ex5 (v{item.latestRelease.version})
                      </a>
                    )}
                    {item.latestRelease?.hasPreset && (
                      <a
                        href={`/api/downloads/preset/${item.latestRelease.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#2D332C] bg-[#161916] px-3 py-2 text-xs font-semibold text-[#F4F6F4] transition-colors hover:border-[#C8F970]/45 hover:text-[#C8F970]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Preset .SET
                      </a>
                    )}
                  </div>

                  <span className="font-mono text-[11px] text-[#8E958E]">
                    {item.orderNumber}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Riwayat Transaksi Pembelian */}
      <section
        aria-labelledby="orders-heading"
        className="rounded-2xl border border-[#1F231F] bg-[#101210] p-5"
      >
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
          <h2 id="orders-heading" className="text-base font-bold text-[#F4F6F4]">
            Riwayat Transaksi ({library.orders.length})
          </h2>
        </div>

        {library.orders.length === 0 ? (
          <p className="mt-3 text-sm text-[#8E958E]">Belum ada transaksi tercatat.</p>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-label="Tabel riwayat transaksi pembelian NexaPip"
            className="nx-table-wrapper mt-4"
          >
            <table className="nx-data-table nx-stackable text-left text-xs">
              <thead>
                <tr className="border-b border-[#1F231F] font-mono uppercase text-[#8E958E]">
                  <th scope="col" className="px-3 py-3">
                    No. Pesanan
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Expert Advisor
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Metode
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Total (IDR)
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Tanggal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F231F]">
                {library.orders.map((o) => {
                  const st = ORDER_STATUS_VISUALS[o.status] ?? ORDER_STATUS_VISUALS.PAID;
                  return (
                    <tr key={o.id} className="transition-colors hover:bg-[#161916]">
                      <th
                        scope="row"
                        className="px-3 py-3 font-mono font-semibold text-[#F4F6F4]"
                      >
                        {o.orderNumber}
                      </th>
                      <td data-label="Expert Advisor" className="px-3 py-3">
                        <Link
                          href={`/market/${o.productSlug}`}
                          className="font-medium text-[#F4F6F4] hover:text-[#C8F970]"
                        >
                          {o.productName}
                        </Link>
                      </td>
                      <td data-label="Metode" className="px-3 py-3 text-[#C3C8C2]">
                        {PAYMENT_METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod}
                      </td>
                      <td
                        data-label="Total (IDR)"
                        className="px-3 py-3 font-mono font-semibold tabular-nums text-[#C8F970]"
                      >
                        {formatIdr(o.amountIdr)}
                      </td>
                      <td data-label="Status" className="px-3 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] ${st.className}`}
                        >
                          <span aria-hidden="true">{st.symbol}</span>
                          {st.label}
                        </span>
                      </td>
                      <td
                        data-label="Tanggal"
                        className="px-3 py-3 font-mono text-[#8E958E] sm:text-right"
                      >
                        {new Date(o.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
