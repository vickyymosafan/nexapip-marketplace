"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  CornerDownRight,
  Download,
  Expand,
  FileCode2,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import type { ProductDetailView } from "@/application/catalog";
import type { EaScreenshotSpec } from "@/domain/types";
import { EquityCurveChart } from "./EquityCurveChart";

type TabId =
  | "overview"
  | "backtest"
  | "parameters"
  | "screenshots"
  | "changelog"
  | "reviews";

interface ProductDetailTabsProps {
  product: ProductDetailView;
  isAuthenticated: boolean;
  isOwned: boolean;
  isAdmin?: boolean;
  initialTab?: TabId;
}

const JAKARTA_DATE_FORMAT = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "short",
  day: "numeric",
});

function formatReviewDate(iso: string): string {
  return JAKARTA_DATE_FORMAT.format(new Date(iso));
}

const TABS: {
  id: TabId;
  label: string;
  compactLabel: string;
  shortLabel: string;
}[] = [
  {
    id: "overview",
    label: "Ringkasan",
    compactLabel: "Ringkasan",
    shortLabel: "Ringkasan",
  },
  {
    id: "backtest",
    label: "Backtest & Ekuitas",
    compactLabel: "Backtest",
    shortLabel: "Backtest",
  },
  {
    id: "parameters",
    label: "Parameter & .SET",
    compactLabel: "Parameter",
    shortLabel: "Input",
  },
  {
    id: "screenshots",
    label: "Pratinjau Chart",
    compactLabel: "Grafik",
    shortLabel: "Grafik",
  },
  {
    id: "changelog",
    label: "Rilis (.ex5)",
    compactLabel: "Rilis .ex5",
    shortLabel: ".ex5",
  },
  {
    id: "reviews",
    label: "Ulasan",
    compactLabel: "Ulasan",
    shortLabel: "Ulasan",
  },
];

export function ProductDetailTabs({
  product,
  isAuthenticated,
  isOwned,
  isAdmin = false,
  initialTab = "overview",
}: ProductDetailTabsProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);
  const [selectedShot, setSelectedShot] = useState<EaScreenshotSpec | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    overview: null,
    backtest: null,
    parameters: null,
    screenshots: null,
    changelog: null,
    reviews: null,
  });

  // Sinkronisasi tab awal jika berubah lewat tautan ?tab=reviews
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // State formulir ulasan
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mt5Broker, setMt5Broker] = useState("");
  const [reviewMsg, setReviewMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [submittingReview, setSubmittingReview] = useState(false);

  // State balasan developer (Admin Studio)
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replySavingId, setReplySavingId] = useState<string | null>(null);
  const [replyMsg, setReplyMsg] = useState<{
    reviewId: string;
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedShot && !dialog.open) {
      dialog.showModal();
    } else if (!selectedShot && dialog.open) {
      dialog.close();
    }
  }, [selectedShot]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      dialog.returnValue = "";
      setSelectedShot(null);
    };
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener("close", onClose);
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
    }
    return () => {
      dialog.removeEventListener("close", onClose);
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  function selectTab(nextId: TabId, moveFocus = false) {
    setActiveTab(nextId);
    const btn = tabRefs.current[nextId];
    if (btn) {
      btn.scrollIntoView({ block: "nearest", inline: "nearest" });
      if (moveFocus) btn.focus();
    }
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, idx: number) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectTab(TABS[(idx + 1) % TABS.length].id, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectTab(TABS[(idx - 1 + TABS.length) % TABS.length].id, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectTab(TABS[0].id, true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectTab(TABS[TABS.length - 1].id, true);
    }
  }

  async function handleReviewSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setReviewMsg(null);
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, title, body, mt5Broker }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewMsg({
          type: "err",
          text: data.error || "Gagal mengirim ulasan.",
        });
        return;
      }
      setReviewMsg({
        type: "ok",
        text: "Ulasan berhasil diterbitkan dan ditampilkan pada halaman produk.",
      });
      setTitle("");
      setBody("");
      router.refresh();
    } catch {
      setReviewMsg({
        type: "err",
        text: "Terjadi gangguan jaringan saat mengirim ulasan.",
      });
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleDeveloperReplySubmit(
    e: React.FormEvent<HTMLFormElement>,
    reviewId: string
  ) {
    e.preventDefault();
    const draft = (replyDrafts[reviewId] ?? "").trim();
    setReplyMsg(null);
    setReplySavingId(reviewId);
    try {
      const res = await fetch(`/api/admin/reviews/${reviewId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: draft }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReplyMsg({
          reviewId,
          type: "err",
          text: data.error || "Gagal menyimpan balasan developer.",
        });
        return;
      }
      setReplyMsg({
        reviewId,
        type: "ok",
        text: "Balasan resmi developer tersimpan.",
      });
      setReplyOpenId(null);
      router.refresh();
    } catch {
      setReplyMsg({
        reviewId,
        type: "err",
        text: "Terjadi gangguan jaringan saat menyimpan balasan.",
      });
    } finally {
      setReplySavingId(null);
    }
  }

  const repliedCount = product.reviews.filter((r) => Boolean(r.developerReply)).length;
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: product.reviews.filter((r) => r.rating === star).length,
  }));

  return (
    <div>
      {/* Bilah Tab Satu Baris Aksesibel (modern-web-guidance: tabs) */}
      <div className="border-b border-[#1F231F]">
        <div
          role="tablist"
          aria-label="Detail Expert Advisor"
          className="nx-tablist-responsive"
        >
          {TABS.map((t, idx) => {
            const selected = activeTab === t.id;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[t.id] = el;
                }}
                id={`tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(t.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`nx-tab nx-spring-btn inline-flex min-h-[40px] w-full items-center justify-center px-2 py-2.5 text-xs font-medium whitespace-nowrap transition-colors sm:w-auto sm:justify-start sm:px-2.5 sm:py-3 md:text-[13px] xl:px-3.5 xl:text-sm ${
                  selected ? "text-[#C8F970]" : "text-[#8E958E] hover:text-[#F4F6F4]"
                }`}
              >
                <span className="sm:hidden">{t.shortLabel}</span>
                <span className="hidden sm:inline xl:hidden">{t.compactLabel}</span>
                <span className="hidden xl:inline">{t.label}</span>
                {t.id === "reviews" && (
                  <span className="ml-1.5 inline-flex rounded bg-[#161916] px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums text-[#C3C8C2]">
                    {product.reviews.length.toLocaleString("id-ID")}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* PANEL RINGKASAN */}
      <div
        role="tabpanel"
        aria-labelledby="tab-overview"
        hidden={activeTab !== "overview"}
        tabIndex={activeTab === "overview" ? 0 : undefined}
        className="nx-tab-panel-in"
      >
        <div className="space-y-6 pt-6">
          <section className="rounded-xl border border-[#1F231F] bg-[#101210] p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-[#F4F6F4]">Arsitektur Strategi</h2>
            <p className="mt-3 text-sm leading-7 text-[#C3C8C2]">{product.description}</p>

            <h3 className="mt-6 font-mono text-xs font-semibold uppercase tracking-wider text-[#C8F970]">
              Keunggulan &amp; Pengaman Risiko
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {product.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 rounded-lg border border-[#1F231F] bg-[#0B0C0B] p-3 text-sm text-[#F4F6F4]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F970]"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-[#1F231F] bg-[#101210] p-5 sm:p-6">
            <h2 className="text-base font-semibold text-[#F4F6F4]">
              Cara Pemasangan di MetaTrader 5 (.ex5)
            </h2>
            <ol className="mt-3.5 space-y-3 text-sm text-[#C3C8C2]">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C8F970]/40 bg-[#141D0B] font-mono text-xs font-bold text-[#C8F970]">
                  1
                </span>
                <span>
                  Selesaikan pembelian sekali bayar (Lifetime), lalu unduh berkas biner{" "}
                  <code className="font-mono text-[#C8F970]">.ex5</code> beserta preset
                  resmi <code className="font-mono text-[#C8F970]">.set</code> langsung
                  dari halaman <strong>Koleksi Saya</strong>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C8F970]/40 bg-[#141D0B] font-mono text-xs font-bold text-[#C8F970]">
                  2
                </span>
                <span>
                  Di terminal MetaTrader 5, buka{" "}
                  <strong>File → Open Data Folder → MQL5 → Experts</strong> dan tempel
                  berkas <code className="font-mono text-[#C8F970]">.ex5</code>, lalu
                  salin preset ke folder <strong>MQL5 → Presets</strong>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C8F970]/40 bg-[#141D0B] font-mono text-xs font-bold text-[#C8F970]">
                  3
                </span>
                <span>
                  Segarkan panel Navigator MT5, tarik EA ke chart simbol rekomendasi (
                  <code className="font-mono text-[#F4F6F4]">
                    {product.symbols[0] || "XAUUSD"}
                  </code>{" "}
                  {product.timeframes[0] || "M15"}), muat berkas preset{" "}
                  <code className="font-mono text-[#C8F970]">.set</code>, dan aktifkan{" "}
                  <strong>Algo Trading</strong>.
                </span>
              </li>
            </ol>
          </section>

          {product.reviews.length > 0 && (
            <section className="rounded-xl border border-[#1F231F] bg-[#101210] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C8F970]">
                    Rekam Jejak Pembeli Terverifikasi
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-mono text-base font-bold tabular-nums text-amber-300">
                      <Star className="h-4 w-4 fill-amber-300" aria-hidden="true" />
                      {product.avgRating.toFixed(1)} / 5.0
                    </span>
                    <span className="text-sm text-[#C3C8C2]">
                      dari {product.reviews.length} pembeli terverifikasi
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => selectTab("reviews", true)}
                  className="nx-spring-btn group inline-flex items-center gap-1.5 rounded-lg border border-[#C8F970]/45 bg-[#141D0B] px-3.5 py-2 text-xs font-semibold text-[#C8F970] transition-colors hover:bg-[#C8F970] hover:text-[#090A09]"
                >
                  Baca {product.reviews.length} Ulasan &amp; Balasan
                  <ArrowRight className="nx-btn-arrow h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {product.reviews.slice(0, 3).map((rev, idx) => (
                  <div
                    key={rev.id}
                    data-nx-reveal="card"
                    style={{ "--nx-delay": `${idx * 60}ms` } as CSSProperties}
                    className="nx-spring-card nx-card-sheen rounded-lg border border-[#1F231F] bg-[#0B0C0B] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-[#F4F6F4]">
                        {rev.authorName}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-amber-300">
                        {"★".repeat(rev.rating)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#8E958E]">
                      {rev.title}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#7E857E]">
                      {rev.mt5Broker && <span className="text-[#C3C8C2]">{rev.mt5Broker}</span>}
                      {rev.mt5Broker && rev.purchaseSource && <span aria-hidden="true">•</span>}
                      <span>{rev.purchaseSource}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* PANEL BACKTEST & EKUITAS */}
      <div
        role="tabpanel"
        aria-labelledby="tab-backtest"
        hidden={activeTab !== "backtest"}
        tabIndex={activeTab === "backtest" ? 0 : undefined}
        className="nx-tab-panel-in"
      >
        <div className="space-y-6 pt-6">
          {product.totalTrades > 0 && product.equityCurve.length >= 2 ? (
            <>
              <EquityCurveChart
                data={product.equityCurve}
                symbol={product.symbols[0] || "XAUUSD"}
              />

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  {
                    label: "Total Profit Bersih",
                    val: `+${product.netProfitPct.toFixed(1)}%`,
                    tone: "text-[#C8F970]",
                  },
                  {
                    label: "Drawdown Ekuitas Maks",
                    val: `${product.maxDrawdownPct.toFixed(2)}%`,
                    tone: "text-amber-300",
                  },
                  {
                    label: "Profit Factor",
                    val: product.profitFactor.toFixed(2),
                    tone: "text-[#F4F6F4]",
                  },
                  {
                    label: "Win Rate",
                    val: `${product.winRatePct.toFixed(1)}%`,
                    tone: "text-[#C8F970]",
                  },
                  {
                    label: "Sharpe Ratio",
                    val: product.sharpeRatio.toFixed(2),
                    tone: "text-[#F4F6F4]",
                  },
                  {
                    label: "Recovery Factor",
                    val: product.recoveryFactor.toFixed(2),
                    tone: "text-[#F4F6F4]",
                  },
                  {
                    label: "Total Transaksi",
                    val: product.totalTrades.toLocaleString("id-ID"),
                    tone: "text-[#C3C8C2]",
                  },
                  {
                    label: "Periode Backtest",
                    val: product.backtestPeriod,
                    tone: "text-[#C3C8C2]",
                  },
                  {
                    label: "Kualitas Pemodelan",
                    val: product.modelingQuality,
                    tone: "text-[#C8F970]",
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-[#1F231F] bg-[#101210] p-4"
                  >
                    <div className="text-xs text-[#8E958E]">{m.label}</div>
                    <div className={`mt-1 font-mono text-base font-bold tabular-nums ${m.tone}`}>
                      {m.val}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-[#1F231F] bg-[#101210] p-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C8F970]">
                Data Strategy Tester Riil
              </p>
              <h2 className="mt-1.5 text-base font-bold text-[#F4F6F4]">
                Laporan Backtest Belum Dilampirkan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#8E958E]">
                NexaPip tidak menampilkan angka backtest buatan. Laporan dan kurva ekuitas
                Strategy Tester MT5 untuk <strong>{product.name}</strong> akan tampil di sini
                setelah hasil pengujian resmi diunggah. Seluruh arsitektur logika, fitur, dan
                parameter input pada tab <strong>Ringkasan</strong> &amp;{" "}
                <strong>Parameter &amp; .SET</strong> diambil langsung dari berkas EA asli.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* PANEL PARAMETER INPUT */}
      <div
        role="tabpanel"
        aria-labelledby="tab-parameters"
        hidden={activeTab !== "parameters"}
        tabIndex={activeTab === "parameters" ? 0 : undefined}
        className="nx-tab-panel-in"
      >
        <div className="space-y-4 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1F231F] bg-[#101210] p-4">
            <div>
              <h2 className="text-base font-semibold text-[#F4F6F4]">
                Parameter Input MetaTrader 5
              </h2>
              <p className="text-xs text-[#8E958E]">
                Seluruh parameter dapat disesuaikan langsung di tab Inputs MT5 (F7) atau
                dimuat instan dengan preset resmi .set.
              </p>
            </div>
            {isOwned && product.latestRelease?.presetContent && (
              <a
                href={`/api/downloads/preset/${product.latestRelease.id}`}
                className="nx-spring-btn inline-flex items-center gap-2 rounded-lg border border-[#C8F970]/45 bg-[#141D0B] px-3.5 py-2 text-xs font-semibold text-[#C8F970] transition-colors hover:bg-[#C8F970] hover:text-[#090A09]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Unduh Preset .SET
              </a>
            )}
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Tabel parameter input MetaTrader 5"
            className="nx-table-wrapper rounded-xl border border-[#1F231F] bg-[#101210]"
          >
            <table className="nx-data-table nx-stackable text-left text-sm">
              <thead>
                <tr className="border-b border-[#1F231F] font-mono text-xs uppercase text-[#8E958E]">
                  <th scope="col" className="px-4 py-3">
                    Parameter
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Grup
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Tipe
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Default
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Deskripsi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F231F]">
                {product.parameters.map((param) => (
                  <tr key={param.name} className="hover:bg-[#161916]">
                    <th
                      scope="row"
                      className="px-4 py-3 font-mono text-xs font-semibold text-[#C8F970]"
                    >
                      {param.name}
                    </th>
                    <td data-label="Grup" className="px-4 py-3 text-xs text-[#C3C8C2]">
                      {param.group}
                    </td>
                    <td
                      data-label="Tipe"
                      className="px-4 py-3 font-mono text-xs text-amber-300"
                    >
                      {param.type}
                    </td>
                    <td
                      data-label="Default"
                      className="px-4 py-3 font-mono text-xs tabular-nums text-[#F4F6F4]"
                    >
                      {param.defaultValue}
                    </td>
                    <td
                      data-label="Deskripsi"
                      className="px-4 py-3 text-xs text-[#8E958E]"
                    >
                      {param.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* PANEL PRATINJAU CHART DENGAN NATIVE <dialog> */}
      <div
        role="tabpanel"
        aria-labelledby="tab-screenshots"
        hidden={activeTab !== "screenshots"}
        tabIndex={activeTab === "screenshots" ? 0 : undefined}
        className="nx-tab-panel-in"
      >
        {product.screenshots.length === 0 ? (
          <div className="pt-6">
            <div className="rounded-xl border border-[#1F231F] bg-[#101210] p-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C8F970]">
                Pratinjau Terminal MT5
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#8E958E]">
                Tangkapan layar chart MetaTrader 5 untuk <strong>{product.name}</strong> belum
                dilampirkan. Setelah Anda mengunggah tangkapan layar eksekusi live atau Strategy
                Tester, pratinjau interaktif akan tampil di sini.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 pt-6 md:grid-cols-2">
          {product.screenshots.map((shot, idx) => (
            <div
              key={shot.id}
              data-nx-reveal="card"
              style={{ "--nx-delay": `${idx * 70}ms` } as CSSProperties}
              className="nx-spring-card nx-card-sheen overflow-hidden rounded-xl border border-[#1F231F] bg-[#101210]"
            >
              <div className="nx-grid-bg relative border-b border-[#1F231F] bg-[#090A09] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#8E958E]">
                  <span>
                    TERMINAL MT5 • {shot.symbol} ({shot.timeframe})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedShot(shot)}
                    aria-label={`Perbesar tampilan ${shot.title}`}
                    className="nx-spring-btn inline-flex items-center gap-1 rounded border border-[#2D332C] bg-[#161916] px-2 py-1 text-[11px] text-[#C3C8C2] transition-colors hover:border-[#C8F970]/45 hover:text-[#C8F970]"
                  >
                    <Expand className="h-3 w-3" aria-hidden="true" />
                    Perbesar
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  {shot.highlights.map((h) => (
                    <div
                      key={h.label}
                      className="rounded-lg border border-[#1F231F] bg-[#101210]/95 p-3 font-mono"
                    >
                      <div className="text-[11px] uppercase text-[#8E958E]">{h.label}</div>
                      <div className="mt-1 text-sm font-bold tabular-nums text-[#C8F970]">
                        {h.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-sm font-semibold text-[#F4F6F4]">{shot.title}</h3>
                <p className="mt-1 text-xs text-[#8E958E]">{shot.caption}</p>
              </div>
            </div>
          ))}
          </div>
        )}

        <dialog
          ref={dialogRef}
          aria-labelledby="lightbox-title"
          {...({ closedby: "any" } as Record<string, string>)}
          className="m-auto w-[min(92vw,720px)] rounded-xl border border-[#2D332C] bg-[#101210] p-0 text-[#F4F6F4] shadow-2xl"
        >
          {selectedShot && (
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-[#1F231F] px-5 py-4">
                <div>
                  <h2 id="lightbox-title" className="text-base font-semibold text-[#F4F6F4]">
                    {selectedShot.title}
                  </h2>
                  <p className="font-mono text-xs text-[#C8F970]">
                    {selectedShot.symbol} • {selectedShot.timeframe} • Telemetri MetaTrader 5
                  </p>
                </div>
                <form method="dialog">
                  <button
                    type="submit"
                    value="close"
                    aria-label="Tutup dialog pratinjau"
                    className="nx-spring-btn rounded-md border border-[#2D332C] bg-[#161916] p-1.5 text-[#C3C8C2] transition-colors hover:border-[#C8F970]/45 hover:text-[#F4F6F4]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
              <div className="space-y-4 p-5">
                <EquityCurveChart
                  data={product.equityCurve}
                  symbol={selectedShot.symbol}
                />
                <p className="text-sm text-[#C3C8C2]">{selectedShot.caption}</p>
              </div>
            </div>
          )}
        </dialog>
      </div>

      {/* PANEL RILIS (.EX5) */}
      <div
        role="tabpanel"
        aria-labelledby="tab-changelog"
        hidden={activeTab !== "changelog"}
        tabIndex={activeTab === "changelog" ? 0 : undefined}
        className="nx-tab-panel-in"
      >
        <div className="space-y-3 pt-6">
          {product.releaseHistory.map((rel, idx) => (
            <div
              key={rel.id}
              className="rounded-xl border border-[#1F231F] bg-[#101210] p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <FileCode2 className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
                  <span className="font-mono text-sm font-bold text-[#F4F6F4]">
                    v{rel.version}
                  </span>
                  <span className="rounded border border-[#C8F970]/40 bg-[#141D0B] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#C8F970]">
                    {idx === 0 ? "TERBARU • BINER .EX5" : "ARSIP .EX5"}
                  </span>
                  <span className="font-mono text-xs text-[#8E958E]">
                    MT5 Build {rel.mt5MinBuild}+
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#8E958E]">
                  {(rel.fileSizeBytes / 1024).toLocaleString("id-ID", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}{" "}
                  KB •{" "}
                  {new Date(rel.createdAt).toLocaleDateString("id-ID", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
              <p className="mt-2.5 text-sm text-[#C3C8C2]">{rel.changelog}</p>
              <div className="mt-3 rounded bg-[#0B0C0B] px-3 py-1.5 font-mono text-[11px] text-[#8E958E] break-all">
                SHA-256: <span className="text-[#C3C8C2]">{rel.sha256}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PANEL ULASAN PEMBELI */}
      <div
        role="tabpanel"
        aria-labelledby="tab-reviews"
        hidden={activeTab !== "reviews"}
        tabIndex={activeTab === "reviews" ? 0 : undefined}
        className="nx-tab-panel-in"
      >
        <div className="space-y-6 pt-6">
          {product.reviews.length > 0 && (
            <section
              aria-label="Ringkasan rating pembeli"
              className="grid grid-cols-1 gap-5 rounded-xl border border-[#1F231F] bg-[#101210] p-5 sm:grid-cols-12 sm:items-center"
            >
              <div className="sm:col-span-5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C8F970]">
                  Ulasan Pembeli Asli
                </p>
                <div className="mt-1.5 flex items-baseline gap-2.5">
                  <span className="font-mono text-3xl font-extrabold tabular-nums text-[#F4F6F4]">
                    {product.avgRating.toFixed(1)}
                  </span>
                  <span className="font-mono text-xs text-[#8E958E]">/ 5.0</span>
                </div>
                <div
                  role="img"
                  aria-label={`Rata-rata ${product.avgRating.toFixed(1)} dari 5 bintang`}
                  className="mt-1.5 flex items-center gap-1 text-amber-400"
                >
                  {Array.from({ length: 5 }, (_, idx) => (
                    <Star
                      key={idx}
                      className={`h-4 w-4 ${
                        idx < Math.round(product.avgRating)
                          ? "fill-amber-400"
                          : "text-[#2D332C]"
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-[#8E958E]">
                  {product.reviews.length} ulasan pembeli terverifikasi •{" "}
                  <span className="font-mono text-[#C8F970]">
                    {repliedCount}/{product.reviews.length} direspon developer
                  </span>
                </p>
              </div>

              <div className="space-y-1.5 sm:col-span-7">
                {ratingCounts.map(({ star, count }) => {
                  const pct =
                    product.reviews.length > 0
                      ? Math.round((count / product.reviews.length) * 100)
                      : 0;
                  return (
                    <div key={star} className="flex items-center gap-2.5 font-mono text-xs">
                      <span className="w-8 shrink-0 text-right tabular-nums text-[#C3C8C2]">
                        {star}★
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#161916]">
                        <div
                          className="h-full rounded-full bg-[#C8F970] transition-[width]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 shrink-0 tabular-nums text-[#8E958E]">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <div className="space-y-4">
            {product.reviews.length === 0 ? (
              <p className="rounded-xl border border-[#1F231F] bg-[#101210] p-6 text-sm text-[#8E958E]">
                Belum ada ulasan pembeli. Jadilah yang pertama mengulas Expert Advisor ini.
              </p>
            ) : (
              product.reviews.map((rev, idx) => {
                const isReplying = replyOpenId === rev.id;
                return (
                  <article
                    key={rev.id}
                    data-nx-reveal="card"
                    style={{ "--nx-delay": `${Math.min(idx, 5) * 60}ms` } as CSSProperties}
                    className="nx-spring-card nx-card-sheen rounded-xl border border-[#1F231F] bg-[#101210] p-5 hover:border-[#2D332C]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#F4F6F4]">
                          {rev.authorName}
                        </span>
                        {rev.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 rounded border border-[#C8F970]/40 bg-[#141D0B] px-2 py-0.5 font-mono text-[11px] text-[#C8F970]">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            Pembelian Terverifikasi
                          </span>
                        )}
                        {rev.purchaseSource && rev.purchaseSource !== "NexaPip" && (
                          <span className="rounded border border-[#2D332C] bg-[#161916] px-2 py-0.5 font-mono text-[11px] text-[#C3C8C2]">
                            {rev.purchaseSource}
                          </span>
                        )}
                        {rev.mt5Broker && (
                          <span className="rounded border border-[#242923] bg-[#0B0C0B] px-2 py-0.5 font-mono text-[11px] text-[#8E958E]">
                            Akun: {rev.mt5Broker}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div
                          role="img"
                          aria-label={`Rating ${rev.rating} dari 5 bintang`}
                          className="flex items-center gap-0.5 text-amber-400"
                        >
                          {Array.from({ length: 5 }, (_, idx) => (
                            <Star
                              key={idx}
                              className={`h-3.5 w-3.5 ${
                                idx < rev.rating ? "fill-amber-400" : "text-[#2D332C]"
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <time
                          dateTime={rev.createdAt}
                          className="font-mono text-[11px] text-[#8E958E]"
                        >
                          {formatReviewDate(rev.createdAt)}
                        </time>
                      </div>
                    </div>

                    <h3 className="mt-2.5 text-sm font-semibold text-[#F4F6F4]">
                      {rev.title}
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#C3C8C2]">
                      {rev.body}
                    </p>

                    {rev.developerReply && (
                      <div className="mt-4 rounded-xl border border-[#1F231F] border-l-2 border-l-[#C8F970] bg-[#0B0C0B] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <CornerDownRight
                              className="h-3.5 w-3.5 text-[#C8F970]"
                              aria-hidden="true"
                            />
                            <span className="text-xs font-bold text-[#F4F6F4]">
                              {rev.developerReplyBy || "M Vicky Mosafan"}
                            </span>
                            <span className="rounded border border-[#C8F970]/40 bg-[#141D0B] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#C8F970]">
                              Balasan Developer
                            </span>
                          </div>
                          {rev.developerReplyAt && (
                            <time
                              dateTime={rev.developerReplyAt}
                              className="font-mono text-[11px] text-[#8E958E]"
                            >
                              {formatReviewDate(rev.developerReplyAt)}
                            </time>
                          )}
                        </div>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#C3C8C2] sm:text-sm">
                          {rev.developerReply}
                        </p>
                      </div>
                    )}

                    {isAdmin && (
                      <div className="mt-3 border-t border-[#1A1E1A] pt-3">
                        {!isReplying ? (
                          <button
                            type="button"
                            onClick={() => {
                              setReplyOpenId(rev.id);
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [rev.id]: prev[rev.id] ?? rev.developerReply ?? "",
                              }));
                            }}
                            className="nx-spring-btn inline-flex items-center gap-1.5 rounded-lg border border-[#2D332C] bg-[#161916] px-2.5 py-1 text-xs font-medium text-[#C3C8C2] transition-colors hover:border-[#C8F970]/45 hover:text-[#C8F970]"
                          >
                            <CornerDownRight className="h-3 w-3" aria-hidden="true" />
                            {rev.developerReply ? "Ubah Balasan Developer" : "Balas sebagai Developer"}
                          </button>
                        ) : (
                          <form
                            onSubmit={(e) => handleDeveloperReplySubmit(e, rev.id)}
                            className="space-y-2.5"
                          >
                            <label
                              htmlFor={`dev-reply-${rev.id}`}
                              className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C8F970]"
                            >
                              Balasan Resmi Developer
                            </label>
                            <textarea
                              id={`dev-reply-${rev.id}`}
                              required
                              minLength={3}
                              rows={2}
                              value={replyDrafts[rev.id] ?? ""}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [rev.id]: e.target.value,
                                }))
                              }
                              placeholder="Tulis tanggapan resmi developer terhadap ulasan pembeli..."
                              className="w-full rounded-lg border border-[#242923] bg-[#0B0C0B] px-3 py-2 text-xs text-[#F4F6F4] placeholder:text-[#8E958E] focus:border-[#C8F970] focus:outline-none sm:text-sm"
                            />
                            {replyMsg?.reviewId === rev.id && (
                              <p
                                role="status"
                                className={`text-xs ${
                                  replyMsg.type === "ok" ? "text-[#C8F970]" : "text-red-400"
                                }`}
                              >
                                {replyMsg.text}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="submit"
                                disabled={replySavingId === rev.id}
                                className="nx-spring-btn nx-btn-shine rounded-lg bg-[#C8F970] px-3 py-1.5 text-xs font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94] disabled:opacity-50"
                              >
                                {replySavingId === rev.id ? "Menyimpan..." : "Simpan Balasan"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setReplyOpenId(null)}
                                className="nx-spring-btn rounded-lg border border-[#2D332C] bg-[#161916] px-3 py-1.5 text-xs text-[#C3C8C2] hover:text-[#F4F6F4]"
                              >
                                Batal
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>

          {/* Formulir Ulasan (validate-input-after-interaction) */}
          <div className="rounded-xl border border-[#1F231F] bg-[#101210] p-5">
            <h3 className="text-base font-semibold text-[#F4F6F4]">
              Tulis Ulasan Trader
            </h3>
            {!isAuthenticated ? (
              <p className="mt-2 text-sm text-[#8E958E]">
                Silakan{" "}
                <a href="/login" className="text-[#C8F970] underline hover:text-[#D7FB94]">
                  masuk ke akun NexaPip
                </a>{" "}
                untuk membagikan pengalaman penggunaan Expert Advisor ini.
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="review-rating"
                      className="block text-xs font-medium text-[#C3C8C2]"
                    >
                      Rating (1–5 Bintang)
                    </label>
                    <select
                      id="review-rating"
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#242923] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] focus:border-[#C8F970] focus:outline-none"
                    >
                      <option value={5}>★★★★★ (5/5 — Sangat Memuaskan)</option>
                      <option value={4}>★★★★☆ (4/5 — Performa Kuat)</option>
                      <option value={3}>★★★☆☆ (3/5 — Stabil)</option>
                      <option value={2}>★★☆☆☆ (2/5 — Perlu Penyesuaian)</option>
                      <option value={1}>★☆☆☆☆ (1/5 — Kurang Cocok)</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="review-broker"
                      className="block text-xs font-medium text-[#C3C8C2]"
                    >
                      Broker / Server MT5 (opsional)
                    </label>
                    <input
                      id="review-broker"
                      type="text"
                      value={mt5Broker}
                      onChange={(e) => setMt5Broker(e.target.value)}
                      placeholder="mis. ICMarkets Raw MT5"
                      className="mt-1.5 w-full rounded-lg border border-[#242923] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] placeholder:text-[#8E958E] focus:border-[#C8F970] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-title"
                    className="block text-xs font-medium text-[#C3C8C2]"
                  >
                    Judul Ulasan
                  </label>
                  <span id="review-title-hint" className="block text-[11px] text-[#8E958E]">
                    Minimal 3 karakter yang merangkum performa EA di broker Anda.
                  </span>
                  <input
                    id="review-title"
                    type="text"
                    required
                    minLength={3}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    aria-describedby="review-title-hint"
                    placeholder="Eksekusi XAUUSD presisi dengan drawdown terjaga"
                    className="nx-input mt-1 w-full rounded-lg border border-[#242923] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] placeholder:text-[#8E958E] focus:border-[#C8F970] focus:outline-none"
                  />
                  <p className="nx-field-error mt-1 text-xs text-red-400">
                    Kesalahan: Masukkan judul ulasan minimal 3 karakter.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="review-body"
                    className="block text-xs font-medium text-[#C3C8C2]"
                  >
                    Ulasan Lengkap
                  </label>
                  <span id="review-body-hint" className="block text-[11px] text-[#8E958E]">
                    Minimal 10 karakter mencakup spread, drawdown, atau pengaturan preset.
                  </span>
                  <textarea
                    id="review-body"
                    required
                    minLength={10}
                    rows={3}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    aria-describedby="review-body-hint"
                    placeholder="Bagikan pengalaman pemasangan .ex5, spread broker, dan kestabilan eksekusi..."
                    className="nx-input mt-1 w-full rounded-lg border border-[#242923] bg-[#0B0C0B] px-3 py-2 text-sm text-[#F4F6F4] placeholder:text-[#8E958E] focus:border-[#C8F970] focus:outline-none"
                  />
                  <p className="nx-field-error mt-1 text-xs text-red-400">
                    Kesalahan: Tuliskan ulasan lengkap minimal 10 karakter.
                  </p>
                </div>

                {reviewMsg && (
                  <p
                    role="status"
                    className={`rounded-lg border px-3 py-2 text-xs ${
                      reviewMsg.type === "ok"
                        ? "border-[#C8F970]/40 bg-[#141D0B] text-[#C8F970]"
                        : "border-red-500/40 bg-[#2B1012] text-red-300"
                    }`}
                  >
                    {reviewMsg.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="nx-spring-btn nx-btn-shine rounded-lg bg-[#C8F970] px-4 py-2 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94] disabled:opacity-50"
                >
                  {submittingReview ? "Menerbitkan..." : "Terbitkan Ulasan"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
