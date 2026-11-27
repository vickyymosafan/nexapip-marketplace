"use client";

import Link from "next/link";
import { useId, useState } from "react";
import {
  ArrowRight,
  Check,
  Cpu,
  CreditCard,
  Fingerprint,
  Infinity as InfinityIcon,
  ShieldCheck,
} from "lucide-react";
import type { Section3IntegrityTarget } from "@/application/catalog";
import { SectionMascotDock } from "@/components/hero/SectionMascotDock";
import { BRAND_CONFIG } from "@/shared/brand";

interface NexaPipCuratedStandardsSectionProps {
  targets: Section3IntegrityTarget[];
}

const CURATION_PILLARS = [
  {
    id: "lifetime",
    icon: InfinityIcon,
    title: "Sekali Beli, Milik Selamanya",
    desc: "Tanpa biaya sewa bulanan dan tanpa langganan tersembunyi. Dapat sekali, tersimpan permanen di Koleksi Saya.",
    href: "/market",
  },
  {
    id: "sha256",
    icon: ShieldCheck,
    title: "Inspeksi SHA-256 Otomatis",
    desc: "Setiap berkas biner .ex5 dicek integritasnya di server menggunakan hashing kriptografis berstandar industri.",
    href: "/library",
  },
  {
    id: "payment",
    icon: CreditCard,
    title: "Pembayaran Mayar Resmi",
    desc: "Dukung QRIS, E-Wallet, dan Virtual Account bank Indonesia langsung melalui katalog Mayar NexaPip yang aman.",
    href: "/market/scalpzone-ea-v5",
  },
  {
    id: "native",
    icon: Cpu,
    title: "100% Native MT5 64-Bit",
    desc: "Dikembangkan untuk arsitektur MetaTrader 5—mendukung akun Hedging maupun Netting pada terminal Windows 64-bit.",
    href: "/market/quantgridpro-v6",
  },
] as const;

function formatBytesToKb(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return "Biner Terkompilasi";
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/**
 * Section 03 Beranda NexaPip:
 * Komposisi bersih 2-baris mengikuti referensi studio gelap 3D:
 * Baris 1 (Perisai Keamanan 3D + Portal Maskot Roaming + Tajuk Editorial & CTA)
 * Baris 2 (4 Kartu Pilar Kurasi Interaktif di atas lantai obsidian 3D).
 */
export function NexaPipCuratedStandardsSection({
  targets,
}: NexaPipCuratedStandardsSectionProps) {
  const uid = useId().replace(/:/g, "");
  const [activePillarIdx, setActivePillarIdx] = useState(1);

  const primaryTarget = targets[0] ?? null;
  const releaseSha = primaryTarget?.latestRelease?.sha256 ?? null;
  const releaseFilename =
    primaryTarget?.latestRelease?.originalFilename ??
    (primaryTarget ? `${primaryTarget.emblemCode}.ex5` : "ExpertAdvisor.ex5");
  const releaseSizeLabel = formatBytesToKb(
    primaryTarget?.latestRelease?.fileSizeBytes
  );
  const shortShaPrefix = releaseSha
    ? `${releaseSha.slice(0, 10)}...`
    : "SHA-256 Terdaftar";
  const mt5Build =
    primaryTarget?.latestRelease?.mt5MinBuild ??
    primaryTarget?.mt5MinBuild ??
    BRAND_CONFIG.minMt5Build;
  const primarySlug = primaryTarget?.slug ?? "quantgridpro-v6";
  const primaryEmblem = primaryTarget?.emblemCode ?? "EX5";

  return (
    <section
      id="standar-ex5"
      data-mascot-section="pillars"
      data-section-visible="false"
      className="nx-sec03-studio nx-section-seam relative overflow-hidden border-b border-[#1F231F]"
    >
      {/* Lapisan atmosfer cahaya studio + busur orbital chartreuse & horizon 3D obsidian */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="nx-sec03-aurora absolute inset-0 bg-[radial-gradient(ellipse_44%_36%_at_25%_26%,rgba(192,246,84,0.12),transparent_70%)]" />

        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1440 700"
          preserveAspectRatio="xMidYMid slice"
          className="nx-parallax-depth h-full w-full"
        >
          <defs>
            <linearGradient id={`${uid}-sky-arc`} x1="0%" y1="0%" x2="100%" y2="25%">
              <stop offset="0%" stopColor="#A6E63A" stopOpacity="0" />
              <stop offset="22%" stopColor="#C8F970" stopOpacity="0.46" />
              <stop offset="56%" stopColor="#9CD938" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#C8F970" stopOpacity="0" />
            </linearGradient>

            <linearGradient id={`${uid}-shield-loop`} x1="0%" y1="0%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#C8F970" stopOpacity="0.06" />
              <stop offset="35%" stopColor="#D7FB94" stopOpacity="0.52" />
              <stop offset="72%" stopColor="#9ED93F" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#C8F970" stopOpacity="0" />
            </linearGradient>

            <linearGradient id={`${uid}-stage-fill`} x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#121A0E" stopOpacity="0.88" />
              <stop offset="16%" stopColor="#080B07" stopOpacity="0.96" />
              <stop offset="60%" stopColor="#040504" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#080A08" stopOpacity="0.95" />
            </linearGradient>

            <linearGradient id={`${uid}-horizon-rim`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8FD42A" stopOpacity="0.05" />
              <stop offset="26%" stopColor="#D7FB94" stopOpacity="0.82" />
              <stop offset="56%" stopColor="#C8F970" stopOpacity="0.34" />
              <stop offset="86%" stopColor="#B8EF56" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#C8F970" stopOpacity="0.05" />
            </linearGradient>

            <linearGradient id={`${uid}-bottom-wave`} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#C8F970" stopOpacity="0.85" />
              <stop offset="42%" stopColor="#D7FB94" stopOpacity="0.55" />
              <stop offset="80%" stopColor="#8FD42A" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#8FD42A" stopOpacity="0" />
            </linearGradient>

            <filter id={`${uid}-neon-soft`} x="-15%" y="-25%" width="130%" height="150%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
          </defs>

          <path
            d="M -90 164 C 210 26, 630 14, 1020 118 C 1220 172, 1380 228, 1530 288"
            fill="none"
            stroke={`url(#${uid}-sky-arc)`}
            strokeWidth="1.4"
          />
          <path
            d="M -60 184 C 175 54, 520 40, 745 162"
            fill="none"
            stroke={`url(#${uid}-sky-arc)`}
            strokeWidth="6"
            opacity="0.22"
            filter={`url(#${uid}-neon-soft)`}
          />

          <path
            d="M -40 248 C 145 126, 525 120, 685 236 C 770 296, 590 356, 235 344"
            fill="none"
            stroke={`url(#${uid}-shield-loop)`}
            strokeWidth="1.35"
          />
          <path
            d="M -40 256 C 145 134, 525 128, 685 244"
            fill="none"
            stroke={`url(#${uid}-shield-loop)`}
            strokeWidth="7"
            opacity="0.16"
            filter={`url(#${uid}-neon-soft)`}
          />
          <path
            d="M 590 -14 C 910 14, 1235 110, 1525 235"
            fill="none"
            stroke={`url(#${uid}-sky-arc)`}
            strokeWidth="1.15"
            opacity="0.65"
          />

          {/* Lantai obsidian 3D tepat di antara Baris 1 & Baris 2 */}
          <path
            d="M -120 356 C 240 294, 920 300, 1560 374 L 1560 740 L -120 740 Z"
            fill={`url(#${uid}-stage-fill)`}
          />

          <path
            d="M -120 356 C 240 294, 920 300, 1560 374"
            fill="none"
            stroke={`url(#${uid}-horizon-rim)`}
            strokeWidth="11"
            opacity="0.28"
            filter={`url(#${uid}-neon-soft)`}
          />
          <path
            d="M -120 356 C 240 294, 920 300, 1560 374"
            fill="none"
            stroke={`url(#${uid}-horizon-rim)`}
            strokeWidth="1.5"
          />

          <path
            d="M -100 406 C 340 350, 980 362, 1560 448"
            fill="none"
            stroke={`url(#${uid}-horizon-rim)`}
            strokeWidth="1.25"
            opacity="0.5"
          />

          <path
            d="M -90 668 C 115 595, 345 612, 585 706"
            fill="none"
            stroke={`url(#${uid}-bottom-wave)`}
            strokeWidth="18"
            opacity="0.34"
            filter={`url(#${uid}-neon-soft)`}
          />
          <path
            d="M -70 676 C 125 608, 335 626, 540 706"
            fill="none"
            stroke={`url(#${uid}-bottom-wave)`}
            strokeWidth="2.4"
            opacity="0.72"
          />

          <path
            d="M 860 708 C 1100 618, 1300 580, 1545 558"
            fill="none"
            stroke={`url(#${uid}-horizon-rim)`}
            strokeWidth="10"
            opacity="0.22"
            filter={`url(#${uid}-neon-soft)`}
          />
          <path
            d="M 860 708 C 1100 618, 1300 580, 1545 558"
            fill="none"
            stroke={`url(#${uid}-horizon-rim)`}
            strokeWidth="1.35"
            opacity="0.55"
          />
        </svg>

        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#090A09]/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#090A09]/90 to-transparent" />
      </div>

      <div className="nx-scroll-section-body relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        {/* Baris 1: Panggung Perisai 3D + Bingkai Portal Maskot + Tajuk Editorial & CTA */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-7">
          {/* Kolom Kiri (5 kol): Visual Perisai & Server Stage */}
          <div
            data-nx-reveal="media"
            className="nx-visual-stage nx-shield-stage-shell relative min-w-0 lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(ellipse_68%_60%_at_50%_46%,rgba(200,249,112,0.22),transparent_72%)] blur-2xl"
            />
            <div className="relative mx-auto max-w-xl">
              <div className="nx-visual-float nx-photo-frame group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/section03/01-security-shield-server-stage.webp"
                  alt="Panggung perisai verifikasi biner .ex5, panel SHA-256, dan node MetaTrader 5 NexaPip"
                  width={755}
                  height={465}
                  loading="eager"
                  decoding="sync"
                  className="nx-stage-shield-feather nx-photo-hover nx-media-zoom h-auto w-full object-contain"
                />
              </div>

              <div
                data-nx-reveal="up"
                style={{ "--nx-delay": "140ms" } as React.CSSProperties}
                className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#242D22] bg-[#0B0E0A]/86 px-3.5 py-2 font-mono text-[11px] shadow-[0_10px_28px_rgba(0,0,0,0.62)]"
              >
                <span className="inline-flex items-center gap-1.5 text-[#C8F970]">
                  <Fingerprint className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{shortShaPrefix}</span>
                </span>
                <span className="truncate text-[#C3C8C2]">
                  {releaseFilename} ({releaseSizeLabel})
                </span>
                <span className="shrink-0 text-[#8E958E]">MT5 Build {mt5Build}+</span>
              </div>
            </div>
          </div>

          {/* Kolom Tengah (3 kol): Bingkai Portal Neon Maskot 3D Roaming NexaPip */}
          <div className="flex justify-center min-w-0 lg:col-span-3">
            <div
              data-nx-reveal="card"
              style={{ "--nx-delay": "100ms" } as React.CSSProperties}
              className="nx-portal-shell nx-card-sheen relative w-full max-w-[264px] rounded-2xl border border-[#C8F970]/70 bg-[radial-gradient(ellipse_at_50%_38%,rgba(200,249,112,0.16),rgba(10,13,10,0.72)_76%)] p-2.5 shadow-[0_0_34px_rgba(200,249,112,0.16),inset_0_1px_0_rgba(255,255,255,0.08)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 -top-px h-[2px] bg-gradient-to-r from-transparent via-[#C8F970] to-transparent"
              />
              <SectionMascotDock
                id="pillars"
                label="03 // Kurasi Biner .EX5"
                variant="portal"
                className="h-44 w-full sm:h-52"
              />

              <Link
                href={`/market/${primarySlug}`}
                className="nx-spring-btn group mt-2 flex min-h-[40px] items-center justify-between gap-2 rounded-xl border border-[#2D362B] bg-[#0B0E0A]/92 px-3 py-1.5 text-xs font-bold text-[#F4F6F4] hover:border-[#C8F970]/75 hover:text-[#C8F970]"
              >
                <span className="truncate font-mono">
                  NexaPip {primaryEmblem}
                </span>
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C8F970]/50 bg-[#141D0B] text-[#C8F970]">
                  <ArrowRight className="nx-btn-arrow h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>

          {/* Kolom Kanan (4 kol): Tajuk Editorial, Ringkasan NexaPip, CTA Pill & Trust Badge */}
          <div className="min-w-0 lg:col-span-4">
            <div
              data-nx-reveal="text"
              style={{ "--delay": "0ms", "--nx-delay": "0ms" } as React.CSSProperties}
              className="nx-sec-text flex items-center gap-3"
            >
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C8F970]">
                03 // Standar Kurasi Marketplace
              </span>
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-r from-[#C8F970]/65 to-transparent"
              />
            </div>

            <h2
              data-nx-reveal="heading"
              style={{ "--delay": "90ms", "--nx-delay": "80ms" } as React.CSSProperties}
              className="nx-sec-text mt-2 text-2xl font-bold tracking-tight text-[#F4F6F4] sm:text-3xl"
            >
              Integritas Biner .EX5 &amp;{" "}
              <span className="text-[#C8F970]">Kepemilikan Tanpa Batas</span>
            </h2>

            <p
              data-nx-reveal="text"
              style={{ "--delay": "160ms", "--nx-delay": "150ms" } as React.CSSProperties}
              className="nx-sec-text mt-3 text-sm leading-relaxed text-[#C3C8C2]"
            >
              Setiap berkas di NexaPip melalui validasi signature{" "}
              <code className="font-mono text-xs text-[#C8F970]">.ex5</code> asli,
              dilengkapi hash{" "}
              <code className="font-mono text-xs text-[#F4F6F4]">SHA-256</code> serta
              preset <code className="font-mono text-xs text-[#F4F6F4]">.set</code>{" "}
              resmi agar siap dipasang permanen di MetaTrader 5 Anda.
            </p>

            <div
              data-nx-reveal="btn"
              style={{ "--delay": "220ms", "--nx-delay": "210ms" } as React.CSSProperties}
              className="nx-sec-text mt-6 flex flex-wrap items-center gap-4"
            >
              <Link
                href="/market"
                className="nx-spring-btn nx-btn-shine group inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-[#C8F970]/80 bg-[#12190D] px-5 py-2 text-xs font-bold text-[#F4F6F4] shadow-[0_0_22px_rgba(200,249,112,0.14)] hover:bg-[#C8F970] hover:text-[#090A09]"
              >
                <span>Pelajari Lebih Lanjut</span>
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#C8F970]/50 bg-[#090A09]/40">
                  <ArrowRight className="nx-btn-arrow h-3 w-3 text-[#C8F970]" aria-hidden="true" />
                </span>
              </Link>

              <span
                aria-hidden="true"
                className="hidden h-7 w-px bg-[#242A23] sm:block"
              />

              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#C3C8C2]">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#242A23] bg-[#101310] text-[#C8F970]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>100% Aman &amp; Terpercaya</span>
              </div>
            </div>
          </div>
        </div>

        {/* Baris 2: 4 Kartu Pilar Interaktif Rapi */}
        <div
          className="nx-stagger-grid mt-14 grid grid-cols-1 gap-4 pt-3 sm:grid-cols-2 lg:grid-cols-4"
          role="group"
          aria-label="Pilar Standar Kurasi NexaPip"
        >
          {CURATION_PILLARS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === activePillarIdx;
            return (
              <article
                key={item.id}
                data-nx-reveal="card"
                style={{ "--nx-delay": `${idx * 75}ms` } as React.CSSProperties}
                className={`nx-stagger-item nx-spring-card nx-card-sheen relative flex min-w-0 flex-col justify-between rounded-2xl border p-5 ${
                  isActive
                    ? "border-[#C8F970]/85 bg-[radial-gradient(ellipse_at_top,rgba(200,249,112,0.16),rgba(13,18,12,0.88)_68%)] shadow-[0_0_34px_rgba(200,249,112,0.18),inset_0_1px_0_rgba(255,255,255,0.08)]"
                    : "border-[#242A23] bg-[#0B0E0B]/82 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-[#394238] hover:bg-[#111511]/88"
                }`}
              >
                {isActive && (
                  <span className="pointer-events-none absolute -top-3 right-4 inline-flex items-center gap-1 rounded-full bg-[#C8F970] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#090A09] shadow-[0_4px_14px_rgba(200,249,112,0.4)]">
                    <Check className="h-3 w-3 stroke-[2.75]" aria-hidden="true" />
                    Terverifikasi
                  </span>
                )}

                <div>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                      isActive
                        ? "border-[#C8F970]/70 bg-[#1B2514] text-[#C8F970]"
                        : "border-[#C8F970]/30 bg-[#141D0B] text-[#C8F970]"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-[#F4F6F4]">
                    <button
                      type="button"
                      onClick={() => setActivePillarIdx(idx)}
                      aria-pressed={isActive}
                      className="inline-flex min-h-[28px] items-center py-0.5 text-left transition-colors after:absolute after:inset-0 hover:text-[#C8F970] focus-visible:outline-none"
                    >
                      {item.title}
                    </button>
                  </h3>
                </div>

                <div className="mt-2 flex items-end justify-between gap-3">
                  <p className="min-w-0 text-xs leading-relaxed text-[#A3AAA3]">
                    {item.desc}
                  </p>
                  <Link
                    href={item.href}
                    aria-label={`Buka halaman ${item.title}`}
                    className={`nx-spring-btn group relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isActive
                        ? "border-[#C8F970]/65 bg-[#1A2413] text-[#C8F970] hover:bg-[#C8F970] hover:text-[#090A09]"
                        : "border-[#2A3029] bg-[#161916] text-[#C3C8C2] hover:border-[#C8F970]/55 hover:text-[#C8F970]"
                    }`}
                  >
                    <ArrowRight className="nx-btn-arrow h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-5 bottom-0 h-[2px] rounded-full bg-[#C8F970] transition-opacity duration-200 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
