"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  CreditCard,
  FileCode2,
  FolderDown,
  Infinity as InfinityIcon,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { HexCoreBadge } from "@/components/layout/BrandMark";

const LEFT_STAGES = [
  {
    icon: Activity,
    title: "Kurasi Strategi MT5",
    subtitle: "XAUUSD, FX Mayor & Indeks",
    href: "/market?category=GOLD_XAUUSD",
    path: "M 275 44 C 415 44, 420 150, 505 162",
  },
  {
    icon: FileCode2,
    title: "Audit Biner .EX5",
    subtitle: "Kompilasi MetaEditor 5 asli",
    href: "/market",
    path: "M 275 128 C 405 128, 430 162, 505 167",
  },
  {
    icon: ShieldCheck,
    title: "Transparansi Backtest",
    subtitle: "Kurva ekuitas & metrik risiko",
    href: "/market/aurum-pulse-xauusd",
    path: "M 275 212 C 405 212, 430 178, 505 173",
  },
  {
    icon: SlidersHorizontal,
    title: "Filter Kategori & DD",
    subtitle: "Pilih EA sesuai profil modal",
    href: "/market?category=PROP_FIRM",
    path: "M 275 296 C 415 296, 420 190, 505 178",
  },
] as const;

const RIGHT_OUTCOMES = [
  {
    icon: InfinityIcon,
    title: "Sekali Beli Lifetime",
    subtitle: "Milik permanen tanpa sewa",
    href: "/market",
    path: "M 595 162 C 680 150, 685 44, 825 44",
  },
  {
    icon: CreditCard,
    title: "Checkout Midtrans IDR",
    subtitle: "QRIS, E-Wallet & Virtual Account",
    href: "/checkout?slug=aurum-pulse-xauusd",
    path: "M 595 167 C 670 162, 695 128, 825 128",
  },
  {
    icon: FolderDown,
    title: "Unduh .EX5 & Preset .SET",
    subtitle: "Tersimpan rapi di Koleksi Saya",
    href: "/library",
    path: "M 595 173 C 670 178, 695 212, 825 212",
  },
  {
    icon: RefreshCw,
    title: "Update Versi Gratis",
    subtitle: "Build MT5 terbaru tanpa biaya",
    href: "/library",
    path: "M 595 178 C 680 190, 685 296, 825 296",
  },
] as const;

const MARKETPLACE_ROUTES = [
  {
    leftIdx: 0,
    rightIdx: 0,
    summary: "Kurasi EA XAUUSD & FX MT5 -> Sekali beli untuk kepemilikan permanen (Lifetime)",
  },
  {
    leftIdx: 1,
    rightIdx: 2,
    summary: "Biner .ex5 lolos inspeksi SHA-256 -> Siap diunduh instan bersama preset .SET",
  },
  {
    leftIdx: 2,
    rightIdx: 1,
    summary: "Audit kurva ekuitas & metrik DD -> Checkout Rupiah cepat via Midtrans QRIS / VA",
  },
  {
    leftIdx: 3,
    rightIdx: 3,
    summary: "Filter profil risiko Prop-Firm & Scalper -> Nikmati pembaruan versi .ex5 gratis",
  },
] as const;

/**
 * Diagram Sirkuit Alur Marketplace NexaPip:
 * Visual interaktif pemetaan dari kurasi strategi MT5 hingga kepemilikan permanen di Koleksi Saya,
 * lengkap dengan tombol Jeda/Putar yang patuh WCAG 2.2.2.
 */
export function NexaPipMarketplaceFlow() {
  const [routeIdx, setRouteIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const shouldAutoPlay = !isPaused && !isHovered && !reducedMotion;

  useEffect(() => {
    if (!shouldAutoPlay) return;
    const timer = window.setInterval(() => {
      setRouteIdx((prev) => (prev + 1) % MARKETPLACE_ROUTES.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [shouldAutoPlay]);

  const activeRoute = MARKETPLACE_ROUTES[routeIdx];
  const leftPath = LEFT_STAGES[activeRoute.leftIdx].path;
  const rightPath = RIGHT_OUTCOMES[activeRoute.rightIdx].path;
  const showAnimatedPackets = !isPaused && !reducedMotion;

  function selectLeftNode(idx: number) {
    const found = MARKETPLACE_ROUTES.findIndex((r) => r.leftIdx === idx);
    if (found >= 0) setRouteIdx(found);
  }

  function selectRightNode(idx: number) {
    const found = MARKETPLACE_ROUTES.findIndex((r) => r.rightIdx === idx);
    if (found >= 0) setRouteIdx(found);
  }

  return (
    <div
      className="relative mx-auto mt-10 max-w-6xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Desktop: Diagram Sirkuit 3-Kolom */}
      <div className="relative hidden items-center justify-between lg:grid lg:grid-cols-12 lg:gap-4 lg:py-4">
        <svg
          aria-hidden="true"
          viewBox="0 0 1100 340"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <filter id="nx-orb-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {LEFT_STAGES.map((item, idx) => (
            <path
              key={item.title}
              d={item.path}
              fill="none"
              stroke={idx === activeRoute.leftIdx ? "#4B5B34" : "#1F231F"}
              strokeWidth={idx === activeRoute.leftIdx ? "1.6" : "1.2"}
              className="transition-colors duration-300"
            />
          ))}
          {RIGHT_OUTCOMES.map((item, idx) => (
            <path
              key={item.title}
              d={item.path}
              fill="none"
              stroke={idx === activeRoute.rightIdx ? "#4B5B34" : "#1F231F"}
              strokeWidth={idx === activeRoute.rightIdx ? "1.6" : "1.2"}
              className="transition-colors duration-300"
            />
          ))}

          <path
            d={leftPath}
            fill="none"
            stroke="#C8F970"
            strokeWidth="2"
            className={showAnimatedPackets ? "nx-signal-path" : "opacity-85"}
          />
          <path
            d={rightPath}
            fill="none"
            stroke="#C8F970"
            strokeWidth="2"
            className={showAnimatedPackets ? "nx-signal-path" : "opacity-85"}
          />

          {showAnimatedPackets && (
            <g filter="url(#nx-orb-glow)">
              <circle r="4" fill="#D7FB94">
                <animateMotion
                  key={`L-${activeRoute.leftIdx}`}
                  dur="1.45s"
                  repeatCount="indefinite"
                  path={leftPath}
                />
              </circle>
              <circle r="4" fill="#D7FB94">
                <animateMotion
                  key={`R-${activeRoute.rightIdx}`}
                  dur="1.45s"
                  begin="0.45s"
                  repeatCount="indefinite"
                  path={rightPath}
                />
              </circle>
            </g>
          )}
        </svg>

        <div className="relative z-10 col-span-3 space-y-4">
          {LEFT_STAGES.map((node, idx) => {
            const Icon = node.icon;
            const active = idx === activeRoute.leftIdx;
            return (
              <Link
                key={node.title}
                href={node.href}
                onMouseEnter={() => selectLeftNode(idx)}
                onFocus={() => selectLeftNode(idx)}
                className={`group flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-all duration-300 ${
                  active
                    ? "translate-x-1 border-[#C8F970]/65 bg-[#151A13] shadow-[0_0_24px_rgba(200,249,112,0.14)]"
                    : "border-[#1F231F] bg-[#101210] hover:border-[#343B33]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      active
                        ? "border-[#C8F970]/50 bg-[#1B2514] text-[#C8F970]"
                        : "border-[#242923] bg-[#0B0C0B] text-[#C3C8C2]"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#F4F6F4]">
                      {node.title}
                    </div>
                    <div className="truncate text-[11px] text-[#8E958E]">
                      {node.subtitle}
                    </div>
                  </div>
                </div>
                <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
                  {active && showAnimatedPackets && (
                    <span
                      aria-hidden="true"
                      className="nx-node-beacon absolute inset-0 rounded-full bg-[#C8F970]"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`relative h-2.5 w-2.5 rounded-full border transition-colors ${
                      active
                        ? "border-[#C8F970] bg-[#C8F970]"
                        : "border-[#343B33] bg-transparent"
                    }`}
                  />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="relative z-10 col-span-6 flex items-center justify-center py-10">
          <HexCoreBadge isAnimating={showAnimatedPackets} stepIndex={routeIdx} />
        </div>

        <div className="relative z-10 col-span-3 space-y-4">
          {RIGHT_OUTCOMES.map((node, idx) => {
            const Icon = node.icon;
            const active = idx === activeRoute.rightIdx;
            return (
              <Link
                key={node.title}
                href={node.href}
                onMouseEnter={() => selectRightNode(idx)}
                onFocus={() => selectRightNode(idx)}
                className={`group flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-all duration-300 ${
                  active
                    ? "-translate-x-1 border-[#C8F970]/65 bg-[#151A13] shadow-[0_0_24px_rgba(200,249,112,0.14)]"
                    : "border-[#1F231F] bg-[#101210] hover:border-[#343B33]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      active
                        ? "border-[#C8F970]/50 bg-[#1B2514] text-[#C8F970]"
                        : "border-[#242923] bg-[#0B0C0B] text-[#8E958E] group-hover:text-[#C8F970]"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#F4F6F4]">
                      {node.title}
                    </div>
                    <div className="truncate text-[11px] text-[#8E958E]">
                      {node.subtitle}
                    </div>
                  </div>
                </div>
                <CheckCircle2
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 transition-all ${
                    active ? "scale-110 text-[#C8F970]" : "text-[#343B33]"
                  }`}
                />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Seluler & Tablet (< lg) */}
      <div className="space-y-4 lg:hidden">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {LEFT_STAGES.map((node, idx) => {
            const Icon = node.icon;
            const active = idx === activeRoute.leftIdx;
            return (
              <Link
                key={node.title}
                href={node.href}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                  active
                    ? "border-[#C8F970]/60 bg-[#151A13]"
                    : "border-[#1F231F] bg-[#101210]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#242923] bg-[#090A09] text-[#C8F970]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#F4F6F4]">
                      {node.title}
                    </div>
                    <div className="truncate text-[11px] text-[#8E958E]">
                      {node.subtitle}
                    </div>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    active ? "bg-[#C8F970]" : "bg-[#2D332C]"
                  }`}
                />
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col items-center py-1">
          <div aria-hidden="true" className="h-4 w-px bg-gradient-to-b from-[#242923] to-[#C8F970]" />
          <HexCoreBadge isAnimating={showAnimatedPackets} stepIndex={routeIdx} />
          <div aria-hidden="true" className="h-4 w-px bg-gradient-to-b from-[#C8F970] to-[#242923]" />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {RIGHT_OUTCOMES.map((node, idx) => {
            const Icon = node.icon;
            const active = idx === activeRoute.rightIdx;
            return (
              <Link
                key={node.title}
                href={node.href}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                  active
                    ? "border-[#C8F970]/60 bg-[#151A13]"
                    : "border-[#1F231F] bg-[#101210]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#242923] bg-[#090A09] text-[#C8F970]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#F4F6F4]">
                      {node.title}
                    </div>
                    <div className="truncate text-[11px] text-[#8E958E]">
                      {node.subtitle}
                    </div>
                  </div>
                </div>
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-[#C8F970]" : "text-[#343B33]"
                  }`}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bilah Status + Kontrol Jeda/Putar Aksesibel */}
      <div className="mx-auto mt-5 flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1F231F] bg-[#101210] px-3.5 py-2.5 text-xs">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
            {showAnimatedPackets && (
              <span
                aria-hidden="true"
                className="nx-node-beacon absolute inset-0 rounded-full bg-[#C8F970]"
              />
            )}
            <span
              aria-hidden="true"
              className="relative h-2 w-2 rounded-full bg-[#C8F970]"
            />
          </span>
          <span className="truncate font-mono text-[11px] text-[#C3C8C2]">
            {activeRoute.summary}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center gap-1" role="group" aria-label="Pilih alur marketplace NexaPip">
            {MARKETPLACE_ROUTES.map((r, idx) => {
              const selected = idx === routeIdx;
              return (
                <button
                  key={r.summary}
                  type="button"
                  onClick={() => setRouteIdx(idx)}
                  aria-label={`Tampilkan alur ${idx + 1}`}
                  aria-pressed={selected}
                  className={`h-6 rounded px-2 font-mono text-[11px] transition-colors ${
                    selected
                      ? "bg-[#C8F970] font-bold text-[#090A09]"
                      : "bg-[#161916] text-[#8E958E] hover:text-[#F4F6F4]"
                  }`}
                >
                  0{idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="inline-flex h-6 items-center gap-1 rounded border border-[#2D332C] bg-[#161916] px-2.5 font-mono text-[11px] font-medium text-[#F4F6F4] transition-colors hover:border-[#C8F970]/50"
          >
            {isPaused ? (
              <>
                <Play className="h-3 w-3 text-[#C8F970]" aria-hidden="true" />
                Putar
              </>
            ) : (
              <>
                <Pause className="h-3 w-3 text-[#C8F970]" aria-hidden="true" />
                Jeda
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
