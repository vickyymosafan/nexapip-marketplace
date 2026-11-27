"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Cpu,
  Eye,
  Play,
  Sliders,
  Star,
  X,
} from "lucide-react";
import type {
  CatalogProductSummary,
  Section3IntegrityTarget,
} from "@/application/catalog";
import { SectionMascotDock } from "@/components/hero/SectionMascotDock";
import { EaEmblem } from "@/components/market/EaEmblem";
import { EquitySparkline } from "@/components/market/EquityCurveChart";
import { computeDiscountPct, formatIdr } from "@/domain/pricing";
import { BRAND_CONFIG, CATEGORY_LABELS } from "@/shared/brand";

interface NexaPipFeaturedCatalogSectionProps {
  showcase: CatalogProductSummary[];
  totalCount: number;
  integrityTargets: Section3IntegrityTarget[];
}

interface MonitorPanelSpec {
  id: "platform" | "chart" | "equity";
  label: string;
  title: string;
  image: string;
  width: number;
  height: number;
  alt: string;
}

const MONITOR_PANELS: readonly MonitorPanelSpec[] = [
  {
    id: "platform",
    label: "Panel Katalog",
    title: "Konsol Ringkasan Katalog MT5",
    image: "/media/section04/02-copy-trade-dashboard.webp",
    width: 590,
    height: 510,
    alt: "Panel ringkasan konsol performa Expert Advisor MetaTrader 5 NexaPip",
  },
  {
    id: "chart",
    label: "Chart XAUUSD",
    title: "Visualisasi Pasar XAUUSD H1/M15",
    image: "/media/section04/05-xauusd-trading-chart.webp",
    width: 565,
    height: 489,
    alt: "Panel grafik candlestick emas XAUUSD MetaTrader 5 NexaPip",
  },
  {
    id: "equity",
    label: "Kurva Ekuitas",
    title: "Simulasi Pertumbuhan Ekuitas EA",
    image: "/media/section04/06-equity-curve-panel.webp",
    width: 496,
    height: 489,
    alt: "Panel kurva ekuitas Strategy Tester Expert Advisor MetaTrader 5",
  },
] as const;

function resolveCardArtwork(slug: string, idx: number) {
  if (slug.includes("quantgrid")) {
    return {
      src: "/media/section04/04-quantgridpro-cube.webp",
      width: 480,
      height: 489,
      alt: "Visual modul kubus arsitektur adaptif QuantGridPro v6.0",
    };
  }
  if (slug.includes("scalpzone") || idx === 0) {
    return {
      src: "/media/section04/03-scalpzone-ea-shield.webp",
      width: 481,
      height: 500,
      alt: "Perisai presisi breakout XAUUSD ScalpZone EA v5.10",
    };
  }
  return {
    src: "/media/section04/04-quantgridpro-cube.webp",
    width: 480,
    height: 489,
    alt: "Visual modul kubus strategi Expert Advisor MetaTrader 5",
  };
}

function formatBytesToKb(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return "Biner .EX5";
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/**
 * Section 04 Beranda NexaPip:
 * Memakai seluruh 5 aset non-maskot dari mt5forge_section04_assets (02-06),
 * mempertahankan maskot 3D roaming NexaPip di pedestal tengah (01-mt5forge-mascot dikecualikan),
 * serta mengikat setiap nominal, ulasan, simbol, dan pratinjau dialog native ke data riil PostgreSQL.
 */
export function NexaPipFeaturedCatalogSection({
  showcase,
  totalCount,
  integrityTargets,
}: NexaPipFeaturedCatalogSectionProps) {
  const uid = useId().replace(/:/g, "");
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);

  const [activeMonitorIdx, setActiveMonitorIdx] = useState(0);
  const [previewIdx, setPreviewIdx] = useState(0);

  const activeMonitor = MONITOR_PANELS[activeMonitorIdx] ?? MONITOR_PANELS[0];
  const flagshipProducts = showcase.slice(0, 2);
  const extraProducts = showcase.slice(2);
  const selectedProduct = showcase[previewIdx] ?? showcase[0] ?? null;
  const matchedRelease =
    integrityTargets.find((t) => t.slug === selectedProduct?.slug)?.latestRelease ??
    integrityTargets[0]?.latestRelease ??
    null;

  // Menjamin perilaku light-dismiss konsisten di seluruh browser ketika dialog[closedby="any"] belum tersedia.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutsideRef.current = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutsideRef.current && isOutside(e)) {
        dialog.close();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  function openPreviewDialog(productIndex = 0) {
    setPreviewIdx(Math.max(0, Math.min(productIndex, Math.max(0, showcase.length - 1))));
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) {
      dlg.showModal();
    }
  }

  function handleMonitorKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) {
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") {
      nextIdx = (idx + 1) % MONITOR_PANELS.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (idx - 1 + MONITOR_PANELS.length) % MONITOR_PANELS.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = MONITOR_PANELS.length - 1;
    }
    if (nextIdx === null) return;
    event.preventDefault();
    setActiveMonitorIdx(nextIdx);
    document.getElementById(`${uid}-mon-${MONITOR_PANELS[nextIdx].id}`)?.focus();
  }

  return (
    <section
      data-mascot-section="catalog"
      data-section-visible="false"
      className="nx-sec04-studio nx-section-seam relative overflow-hidden border-b border-[#1F231F]"
    >
      {/* Lapisan Studio Candlestick Gelap, Busur Orbital, & Lantai Cakrawala 3D */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="nx-sec04-aurora absolute inset-0 bg-[radial-gradient(ellipse_38%_34%_at_50%_30%,rgba(200,249,112,0.12),transparent_72%)]" />

        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1440 860"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`${uid}-candle-fade`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9ED93F" stopOpacity="0.04" />
              <stop offset="45%" stopColor="#C8F970" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#9ED93F" stopOpacity="0" />
            </linearGradient>

            <linearGradient id={`${uid}-stage-horizon`} x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#121A0E" stopOpacity="0.9" />
              <stop offset="18%" stopColor="#080B07" stopOpacity="0.96" />
              <stop offset="64%" stopColor="#040504" stopOpacity="0.99" />
              <stop offset="100%" stopColor="#080A08" stopOpacity="0.96" />
            </linearGradient>

            <linearGradient id={`${uid}-rim-stroke`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8FD42A" stopOpacity="0.06" />
              <stop offset="32%" stopColor="#C8F970" stopOpacity="0.28" />
              <stop offset="68%" stopColor="#D7FB94" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#9ED93F" stopOpacity="0.08" />
            </linearGradient>

            <linearGradient id={`${uid}-orbit-sweep`} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#9ED93F" stopOpacity="0" />
              <stop offset="28%" stopColor="#D7FB94" stopOpacity="0.58" />
              <stop offset="72%" stopColor="#C8F970" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#9ED93F" stopOpacity="0" />
            </linearGradient>

            <filter id={`${uid}-blur-glow`} x="-15%" y="-20%" width="130%" height="140%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
          </defs>

          {/* Siluet candlestick trading halus di latar studio sisi kiri & kanan */}
          <g fill={`url(#${uid}-candle-fade)`} stroke="#9ED93F" strokeOpacity="0.14">
            <line x1="76" y1="68" x2="76" y2="148" strokeWidth="1" />
            <rect x="70" y="88" width="12" height="36" rx="2" />
            <line x1="108" y1="50" x2="108" y2="128" strokeWidth="1" />
            <rect x="102" y="64" width="12" height="38" rx="2" />
            <line x1="140" y1="74" x2="140" y2="156" strokeWidth="1" />
            <rect x="134" y="94" width="12" height="30" rx="2" />

            <line x1="1272" y1="58" x2="1272" y2="164" strokeWidth="1" />
            <rect x="1266" y="76" width="12" height="48" rx="2" />
            <line x1="1306" y1="36" x2="1306" y2="144" strokeWidth="1" />
            <rect x="1300" y="54" width="12" height="54" rx="2" />
            <line x1="1340" y1="66" x2="1340" y2="188" strokeWidth="1" />
            <rect x="1334" y="84" width="12" height="62" rx="2" />
            <line x1="1374" y1="42" x2="1374" y2="170" strokeWidth="1" />
            <rect x="1368" y="62" width="12" height="58" rx="2" />
          </g>

          {/* Kurva orbital latar belakang melewati di balik monitor kanan */}
          <path
            d="M 540 318 C 745 270, 1140 288, 1520 392"
            fill="none"
            stroke={`url(#${uid}-orbit-sweep)`}
            strokeWidth="1.4"
          />
          <path
            d="M -60 296 C 180 236, 485 268, 765 344"
            fill="none"
            stroke={`url(#${uid}-orbit-sweep)`}
            strokeWidth="1.1"
            opacity="0.48"
          />

          {/* Panggung lantai obsidian 3D memisahkan Baris 1 dan 2 kartu unggulan */}
          <path
            d="M -100 398 C 280 356, 980 342, 1540 420 L 1540 890 L -100 890 Z"
            fill={`url(#${uid}-stage-horizon)`}
          />
          <path
            d="M -100 398 C 280 356, 980 342, 1540 420"
            fill="none"
            stroke={`url(#${uid}-rim-stroke)`}
            strokeWidth="10"
            opacity="0.28"
            filter={`url(#${uid}-blur-glow)`}
          />
          <path
            d="M -100 398 C 280 356, 980 342, 1540 420"
            fill="none"
            stroke={`url(#${uid}-rim-stroke)`}
            strokeWidth="1.5"
          />

          {/* Aksen gelombang pendar sudut kiri bawah & kanan bawah */}
          <path
            d="M -60 832 C 160 778, 380 792, 620 875"
            fill="none"
            stroke={`url(#${uid}-orbit-sweep)`}
            strokeWidth="16"
            opacity="0.24"
            filter={`url(#${uid}-blur-glow)`}
          />
          <path
            d="M 860 875 C 1100 790, 1320 770, 1520 822"
            fill="none"
            stroke={`url(#${uid}-orbit-sweep)`}
            strokeWidth="14"
            opacity="0.22"
            filter={`url(#${uid}-blur-glow)`}
          />
        </svg>

        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#090A09]/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#090A09]/90 to-transparent" />
      </div>

      <div className="nx-scroll-section-body relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Baris 1: Editorial Kiri + Pedestal Maskot Tengah + Showcase Monitor Kanan */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-5">
          {/* Kolom Kiri (5 kol): Judul, Subjudul NexaPip, CTA Katalog & Preview EA */}
          <div className="lg:col-span-5">
            <div
              style={{ "--delay": "0ms" } as React.CSSProperties}
              className="nx-sec-text inline-flex items-center gap-2 rounded-full border border-[#2B3527] bg-[#10150E]/90 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C8F970]"
            >
              04 // Pilihan Editor NexaPip
            </div>

            <h2
              style={{ "--delay": "90ms" } as React.CSSProperties}
              className="nx-sec-text mt-4 text-3xl font-bold tracking-tight text-[#F4F6F4] sm:text-4xl lg:leading-[1.08]"
            >
              <span className="text-[#C8F970]">Expert Advisor</span>
              <br />
              MetaTrader 5 Pilihan
            </h2>

            <p
              style={{ "--delay": "160ms" } as React.CSSProperties}
              className="nx-sec-text mt-3.5 max-w-lg text-sm leading-relaxed text-[#C3C8C2]"
            >
              Kurasi robot XAUUSD, multi-pair tren, Prop-Firm, hingga scalper ECN
              lengkap dengan validasi biner{" "}
              <code className="font-mono text-xs text-[#C8F970]">.ex5</code>,
              kurva ekuitas historis, serta harga tunggal seumur hidup.
            </p>

            <div
              style={{ "--delay": "220ms" } as React.CSSProperties}
              className="nx-sec-text mt-6 flex flex-wrap items-center gap-3.5"
            >
              <Link
                href="/market"
                className="nx-spring-btn group inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-[#C8F970] px-5 py-2 text-xs font-bold text-[#090A09] shadow-[0_0_26px_rgba(200,249,112,0.28)] hover:bg-[#D7FB94]"
              >
                <span>Lihat Semua Katalog ({totalCount} EA)</span>
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#090A09] text-[#C8F970]">
                  <ArrowRight className="nx-btn-arrow h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>

              <button
                type="button"
                onClick={() => openPreviewDialog(0)}
                className="nx-spring-btn inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#313B2E] bg-[#111510] px-5 py-2 text-xs font-semibold text-[#F4F6F4] hover:border-[#C8F970]/65 hover:text-[#C8F970]"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#3A4537] bg-[#181E17] text-[#C8F970]">
                  <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                </span>
                <span>Preview EA</span>
              </button>
            </div>
          </div>

          {/* Kolom Tengah (3 kol): Pedestal Orbital 3D Khusus Maskot Roaming NexaPip */}
          <div className="flex justify-center lg:col-span-3">
            <SectionMascotDock
              id="catalog"
              label="04 // Katalog"
              variant="stage"
              className="h-52 w-48 sm:h-60 sm:w-56"
            />
          </div>

          {/* Kolom Kanan (4 kol): Showcase Monitor Utama (02) + Thumbnail Switcher (05 & 06) */}
          <div className="nx-visual-stage nx-sec04-stage-shell relative lg:col-span-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(ellipse_68%_60%_at_52%_44%,rgba(200,249,112,0.22),transparent_72%)] blur-2xl"
            />

            <div className="relative mx-auto max-w-md">
              {/* Gambar monitor besar aktif */}
              <div className="nx-visual-float nx-photo-frame group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={activeMonitor.id}
                  src={activeMonitor.image}
                  alt={activeMonitor.alt}
                  width={activeMonitor.width}
                  height={activeMonitor.height}
                  loading="eager"
                  decoding="sync"
                  className="nx-sec04-monitor-feather nx-photo-swap nx-photo-hover h-auto w-full object-contain"
                />
              </div>

              {/* Strip pemilih tampilan monitor (memastikan aset 02, 05, & 06 tampil seketika tanpa overflow di 320px) */}
              <div
                role="tablist"
                aria-label="Pilih tampilan visual analitik Expert Advisor"
                className="nx-mon-tablist mt-2"
              >
                {MONITOR_PANELS.map((panel, idx) => {
                  const selected = idx === activeMonitorIdx;
                  return (
                    <button
                      key={panel.id}
                      id={`${uid}-mon-${panel.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActiveMonitorIdx(idx)}
                      onKeyDown={(e) => handleMonitorKeyDown(e, idx)}
                      className={`nx-mon-tab nx-spring-btn flex flex-col items-center gap-1 rounded-xl border p-1.5 text-center transition-colors ${
                        selected
                          ? "border-[#C8F970]/75 bg-[#12190E]/90 text-[#C8F970]"
                          : "border-[#222820] bg-[#0B0E0B]/85 text-[#C3C8C2] hover:border-[#374234] hover:text-[#F4F6F4]"
                      }`}
                    >
                      <div className="flex h-8 w-full items-center justify-center overflow-hidden rounded bg-[#070907] sm:h-9">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={panel.image}
                          alt={panel.title}
                          width={panel.width}
                          height={panel.height}
                          loading="eager"
                          decoding="sync"
                          className="nx-asset-screen h-full w-full object-contain"
                        />
                      </div>
                      <span className="w-full truncate font-mono text-[11px] font-semibold leading-tight">
                        {panel.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Baris 2: Dua Kartu Produk Flagship Identik UI/UX Referensi (03 & 04) */}
        <div
          className={`nx-stagger-grid mt-10 grid grid-cols-1 gap-5 ${
            flagshipProducts.length === 1 ? "lg:max-w-2xl" : "lg:grid-cols-2"
          }`}
        >
          {flagshipProducts.map((product, idx) => {
            const art = resolveCardArtwork(product.slug, idx);
            const discountPct = computeDiscountPct(
              product.priceIdr,
              product.originalPriceIdr
            );
            return (
              <article
                key={product.id}
                className="nx-stagger-item nx-spring-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#262F24] bg-[#0B0E0B]/84 p-5 shadow-[0_18px_40px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.05)] transition-colors hover:border-[#C8F970]/70 hover:bg-[#0F140E]/92 sm:p-6"
              >
                {/* Sorot lantai neon di bawah & sudut kanan kartu */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-8 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#C8F970]/45 via-[#D7FB94] to-[#C8F970]/45 opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -bottom-10 h-32 w-48 rounded-full bg-[radial-gradient(circle,rgba(200,249,112,0.14),transparent_70%)] opacity-75"
                />

                <div>
                  {/* Kepala Kartu: Heksagon Emblem + Kategori + Nama + Rating */}
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 transition-transform duration-300 group-hover:scale-105">
                      <EaEmblem
                        code={product.emblemCode}
                        accent={product.emblemAccent}
                        size="md"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#C8F970]">
                          {CATEGORY_LABELS[product.category]}
                        </span>

                        {product.reviewCount > 0 ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-400/35 bg-[#1B170A] px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-amber-300">
                            <Star className="h-3 w-3 fill-amber-300" aria-hidden="true" />
                            {product.avgRating.toFixed(1)} ({product.reviewCount})
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#C8F970]/35 bg-[#141D0B] px-2 py-0.5 font-mono text-[11px] font-bold text-[#C8F970]">
                            .EX5 Valid
                          </span>
                        )}
                      </div>

                      <h3 className="mt-1 flex flex-wrap items-center gap-1.5 text-lg font-bold tracking-tight text-[#F4F6F4] transition-colors group-hover:text-[#C8F970] sm:text-xl">
                        <Link
                          href={`/market/${product.slug}`}
                          className="after:absolute after:inset-0 focus-visible:outline-none"
                        >
                          {product.name}
                        </Link>
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-[#C8F970]"
                          aria-hidden="true"
                        />
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-[#C3C8C2]">
                        {product.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Pita Tengah: Pill Simbol Kiri + Artwork Produk 3D Kanan (03 & 04) */}
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                      {product.symbols.slice(0, 3).map((sym) => (
                        <span
                          key={sym}
                          className="rounded-full border border-[#2B3429] bg-[#121611] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F4F6F4]"
                        >
                          {sym}
                        </span>
                      ))}
                      <span className="rounded-full border border-[#252C24] bg-[#0F120F] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#C3C8C2]">
                        {product.timeframes.join("/")}
                      </span>
                    </div>

                    <div className="relative h-24 w-28 shrink-0 sm:h-28 sm:w-32">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={art.src}
                        alt={art.alt}
                        width={art.width}
                        height={art.height}
                        loading="eager"
                        decoding="sync"
                        className="nx-sec04-card-art h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>
                  </div>

                  {/* Bilah Spesifikasi Teknis 3 Kolom (<dl> hanya berisi div pembungkus langsung dt + dd) */}
                  <dl className="mt-3 grid grid-cols-1 gap-3 border-y border-[#1E251D] py-3 sm:grid-cols-3 sm:gap-4">
                    <div className="min-w-0">
                      <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#8E958E]">
                        <Cpu className="h-3.5 w-3.5 shrink-0 text-[#C8F970]" aria-hidden="true" />
                        <span>Arsitektur Biner</span>
                      </dt>
                      <dd className="mt-1 text-xs font-bold text-[#F4F6F4]">
                        Build MT5 {product.mt5MinBuild}+
                      </dd>
                    </div>

                    <div className="min-w-0 sm:border-l sm:border-[#1E251D] sm:pl-4">
                      <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#8E958E]">
                        <Coins className="h-3.5 w-3.5 shrink-0 text-[#C8F970]" aria-hidden="true" />
                        <span>Deposit Minimum</span>
                      </dt>
                      <dd className="mt-1 font-mono text-xs font-bold tabular-nums text-[#F4F6F4]">
                        {formatIdr(product.minDepositIdr)}
                      </dd>
                    </div>

                    <div className="min-w-0 sm:border-l sm:border-[#1E251D] sm:pl-4">
                      <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#8E958E]">
                        <Sliders className="h-3.5 w-3.5 shrink-0 text-[#C8F970]" aria-hidden="true" />
                        <span>Paket Preset</span>
                      </dt>
                      <dd className="mt-1 text-xs font-bold text-[#F4F6F4]">
                        .SET Resmi v{product.latestVersion}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Footer Harga Tunggal Lifetime + Kontrol Terpisah Preview & Indikator Arah */}
                <div className="mt-4 flex flex-wrap items-end justify-between gap-2.5">
                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#8E958E]">
                      Sekali Beli • Lifetime
                    </span>
                    {discountPct && product.originalPriceIdr && (
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                        <s className="tabular-nums text-[#8E958E]">
                          {formatIdr(product.originalPriceIdr)}
                        </s>
                        <span className="rounded border border-[#C8F970]/40 bg-[#141D0B] px-1.5 py-0.5 text-[11px] font-bold text-[#C8F970]">
                          -{discountPct}%
                        </span>
                      </div>
                    )}
                    <span className="whitespace-nowrap font-mono text-lg font-extrabold tabular-nums text-[#F4F6F4] sm:text-2xl">
                      {formatIdr(product.priceIdr)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openPreviewDialog(idx)}
                      aria-label={`Pratinjau cepat ${product.name}`}
                      className="nx-spring-btn relative z-10 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#2B3429] bg-[#131812] px-3 py-1 font-mono text-[11px] font-semibold text-[#C3C8C2] hover:border-[#C8F970]/65 hover:text-[#C8F970]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </button>

                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2B3429] bg-[#141A12] text-[#C8F970] transition-colors duration-300 group-hover:border-[#C8F970] group-hover:bg-[#C8F970] group-hover:text-[#090A09]"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Jika admin menambahkan produk unggulan ke-3+, tampilkan ringkas tanpa merusak komposisi utama */}
        {extraProducts.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {extraProducts.map((extra) => (
              <Link
                key={extra.id}
                href={`/market/${extra.slug}`}
                className="nx-spring-btn flex items-center justify-between gap-3 rounded-xl border border-[#242C22] bg-[#0B0E0B]/85 px-4 py-3 hover:border-[#C8F970]/60"
              >
                <div className="min-w-0">
                  <span className="block font-mono text-[11px] text-[#C8F970]">
                    {CATEGORY_LABELS[extra.category]} • v{extra.latestVersion}
                  </span>
                  <span className="truncate font-bold text-[#F4F6F4]">{extra.name}</span>
                </div>
                <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-[#F4F6F4]">
                  {formatIdr(extra.priceIdr)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Native <dialog> Modal untuk Pratinjau EA Riil (dibuka lewat showModal(), bebas role/aria-modal duplikat) */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby={`${uid}-dialog-title`}
        className="m-auto w-[min(92vw,760px)] rounded-2xl border border-[#2B3527] bg-[#0A0D0A] p-0 text-[#F4F6F4] shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
      >
        {selectedProduct && (
          <div className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#1D241C] pb-4">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C8F970]">
                  Pratinjau Spesifikasi Riil NexaPip
                </span>
                <h2
                  id={`${uid}-dialog-title`}
                  className="mt-1 text-xl font-bold tracking-tight text-[#F4F6F4]"
                >
                  {selectedProduct.name}
                </h2>
              </div>

              <form method="dialog">
                <button
                  type="submit"
                  aria-label="Tutup pratinjau"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2B3429] bg-[#141813] text-[#C3C8C2] hover:border-[#C8F970]/65 hover:text-[#F4F6F4]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            {showcase.length > 1 && (
              <div
                role="group"
                aria-label="Pilih produk untuk pratinjau cepat"
                className="mt-4 flex flex-wrap gap-2"
              >
                {showcase.map((item, idx) => {
                  const isCurrent = idx === previewIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPreviewIdx(idx)}
                      aria-pressed={isCurrent}
                      className={`min-h-[32px] rounded-lg border px-3 py-1 font-mono text-xs font-semibold transition-colors ${
                        isCurrent
                          ? "border-[#C8F970] bg-[#151E11] text-[#C8F970]"
                          : "border-[#252C24] bg-[#101310] text-[#C3C8C2] hover:border-[#394238]"
                      }`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#1E251D] bg-[#070907] p-3.5">
                <div className="flex items-center justify-between font-mono text-[11px] text-[#C8F970]">
                  <span>Visual Chart &amp; Rilis .EX5</span>
                  <span>v{selectedProduct.latestVersion}</span>
                </div>
                <div className="mt-2 h-36 overflow-hidden rounded-lg bg-[#050605]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeMonitor.image}
                    alt={activeMonitor.alt}
                    width={activeMonitor.width}
                    height={activeMonitor.height}
                    className="nx-asset-screen h-full w-full object-contain"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-[#1E251D] bg-[#0C100C] p-3.5 font-mono text-xs">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#8E958E]">Format Pengiriman</span>
                    <span className="font-bold text-[#C8F970]">
                      .EX5 + Preset .SET ({formatBytesToKb(matchedRelease?.fileSizeBytes)})
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#8E958E]">Deposit Minimum</span>
                    <span className="font-bold tabular-nums text-[#F4F6F4]">
                      {formatIdr(selectedProduct.minDepositIdr)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#8E958E]">Terminal MT5</span>
                    <span className="text-[#F4F6F4]">
                      Build {selectedProduct.mt5MinBuild}+ (64-bit)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#8E958E]">Broker Disarankan</span>
                    <span className="truncate text-[#C3C8C2]">
                      {selectedProduct.recommendedBrokerType}
                    </span>
                  </div>
                </div>

                {selectedProduct.totalTrades > 0 &&
                selectedProduct.equitySparkline.length >= 2 ? (
                  <div className="mt-3 h-14 border-t border-[#1C221B] pt-2">
                    <EquitySparkline
                      values={selectedProduct.equitySparkline}
                      height={48}
                    />
                  </div>
                ) : (
                  <div className="mt-3 border-t border-[#1C221B] pt-2 text-[11px] text-[#C3C8C2]">
                    SHA-256:{" "}
                    <span className="text-[#C8F970]">
                      {matchedRelease?.sha256
                        ? `${matchedRelease.sha256.slice(0, 18)}...`
                        : "Tervalidasi saat checkout"}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#1D241C] pt-4">
              <div>
                <span className="block font-mono text-[11px] uppercase text-[#8E958E]">
                  Harga Tunggal • Kepemilikan Selamanya
                </span>
                {computeDiscountPct(
                  selectedProduct.priceIdr,
                  selectedProduct.originalPriceIdr
                ) &&
                  selectedProduct.originalPriceIdr && (
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                      <s className="tabular-nums text-[#8E958E]">
                        {formatIdr(selectedProduct.originalPriceIdr)}
                      </s>
                      <span className="rounded border border-[#C8F970]/40 bg-[#141D0B] px-1.5 py-0.5 text-[11px] font-bold text-[#C8F970]">
                        -{computeDiscountPct(selectedProduct.priceIdr, selectedProduct.originalPriceIdr)}%
                      </span>
                    </div>
                  )}
                <span className="font-mono text-lg font-extrabold tabular-nums text-[#F4F6F4]">
                  {formatIdr(selectedProduct.priceIdr)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {selectedProduct.checkoutUrl ? (
                  <a
                    href={selectedProduct.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nx-spring-btn inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#C8F970]/45 bg-[#141D0B] px-4 py-2 text-xs font-bold text-[#C8F970] hover:bg-[#C8F970] hover:text-[#090A09]"
                  >
                    Beli via Mayar
                  </a>
                ) : (
                  <Link
                    href={`/checkout?slug=${selectedProduct.slug}`}
                    className="nx-spring-btn inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#2F3A2D] bg-[#141A13] px-4 py-2 text-xs font-semibold text-[#F4F6F4] hover:border-[#C8F970]/65"
                  >
                    Buat Pesanan
                  </Link>
                )}
                <Link
                  href={`/market/${selectedProduct.slug}`}
                  className="nx-spring-btn inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#C8F970] px-4 py-2 text-xs font-bold text-[#090A09] hover:bg-[#D7FB94]"
                >
                  <span>Buka Detail Lengkap</span>
                  <ArrowRight className="nx-btn-arrow h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
