"use client";

import Link from "next/link";
import { useId, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  CreditCard,
  Fingerprint,
  Globe2,
  Infinity as InfinityIcon,
  ShieldCheck,
  Terminal,
  TrendingUp,
} from "lucide-react";
import type { Section3IntegrityTarget } from "@/application/catalog";
import { SectionMascotDock } from "@/components/hero/SectionMascotDock";
import { EquitySparkline } from "@/components/market/EquityCurveChart";
import { formatIdr } from "@/domain/pricing";
import { BRAND_CONFIG, CATEGORY_LABELS } from "@/shared/brand";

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
    badge: "Lifetime IDR",
    highlight: "Kepemilikan permanen .ex5 & preset .set langsung di akun pembeli.",
  },
  {
    id: "sha256",
    icon: ShieldCheck,
    title: "Inspeksi SHA-256 Otomatis",
    desc: "Setiap berkas biner .ex5 dicek integritasnya di server menggunakan hashing kriptografis berstandar industri.",
    href: "/library",
    badge: "SHA-256 Valid",
    highlight: "Verifikasi biner ketat: menerima .ex5 asli, menolak .ex4 dan kode sumber .mq5.",
  },
  {
    id: "payment",
    icon: CreditCard,
    title: "Pembayaran Lokal Instan",
    desc: "Dukung QRIS, E-Wallet, dan Virtual Account bank Indonesia via Midtrans dengan konfirmasi otomatis seketika.",
    href: "/checkout?slug=scalpzone-ea-v5",
    badge: "Midtrans IDR",
    highlight: "Transaksi cepat dalam Rupiah tanpa komisi tersembunyi atau antrean manual.",
  },
  {
    id: "native",
    icon: Cpu,
    title: "100% Native MT5 64-Bit",
    desc: "Dikembangkan untuk arsitektur MetaTrader 5—mendukung akun Hedging maupun Netting pada terminal Windows 64-bit.",
    href: "/market/quantgridpro-v6",
    badge: "MT5 Build 4260+",
    highlight: "Kompatibel penuh pada terminal MetaTrader 5 desktop 64-bit dan VPS modern.",
  },
] as const;

interface HardwareModuleCardSpec {
  id: string;
  label: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  note: string;
}

const VAULT_MODULES: readonly HardwareModuleCardSpec[] = [
  {
    id: "audit",
    label: "Audit Biner",
    image: "/media/section03/03-license-verified-panel.webp",
    width: 235,
    height: 168,
    alt: "Panel audit validasi berkas biner .ex5 resmi NexaPip",
    title: "Audit Kompilasi .EX5",
    note: "Header terkompilasi MetaEditor 5 diperiksa otomatis untuk menjamin stabilitas eksekusi.",
  },
  {
    id: "digest",
    label: "Digest Hash",
    image: "/media/section03/04-sha256-fingerprint-panel.webp",
    width: 245,
    height: 150,
    alt: "Panel sidik jari kriptografis SHA-256 biner .ex5 NexaPip",
    title: "Sidik Jari SHA-256",
    note: "Checksum 64-karakter memastikan berkas yang diunduh pembayar identik byte-per-byte.",
  },
  {
    id: "binary",
    label: "Berkas .EX5",
    image: "/media/section03/05-ex5-binary-file.webp",
    width: 250,
    height: 245,
    alt: "Ikon berkas biner terkompilasi .ex5 dengan cincin proteksi",
    title: "Distribusi Murni .EX5",
    note: "Hanya biner .ex5 siap pakai dan preset .set yang dibagikan—kode .mq5 terlindungi penuh.",
  },
  {
    id: "vault",
    label: "Brankas EA",
    image: "/media/section03/06-protected-server-rack.webp",
    width: 275,
    height: 230,
    alt: "Ilustrasi rak server brankas penyimpanan permanen rilis .ex5",
    title: "Brankas Koleksi Permanen",
    note: "Riwayat versi dan pembaruan rilis .ex5 tersimpan aman di menu Koleksi Saya selamanya.",
  },
] as const;

function formatBytesToKb(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return "Biner Terkompilasi";
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/**
 * Section 03 Beranda NexaPip:
 * Disusun mengikuti layout referensi utama memakai seluruh aset non-maskot dari mt5forge_section03_assets
 * sambil mempertahankan maskot 3D roaming NexaPip dan data katalog .ex5 riil dari PostgreSQL.
 */
export function NexaPipCuratedStandardsSection({
  targets,
}: NexaPipCuratedStandardsSectionProps) {
  const uid = useId().replace(/:/g, "");
  const [activePillarIdx, setActivePillarIdx] = useState(1);
  const [selectedTargetIdx, setSelectedTargetIdx] = useState(0);
  const [activeModuleIdx, setActiveModuleIdx] = useState(0);
  const [copiedSha, setCopiedSha] = useState(false);

  const safeTargets = targets;
  const activeTarget = safeTargets[selectedTargetIdx] ?? safeTargets[0] ?? null;
  const activePillar = CURATION_PILLARS[activePillarIdx] ?? CURATION_PILLARS[1];
  const activeModule = VAULT_MODULES[activeModuleIdx] ?? VAULT_MODULES[0];

  const releaseSha = activeTarget?.latestRelease?.sha256 ?? null;
  const releaseFilename =
    activeTarget?.latestRelease?.originalFilename ??
    (activeTarget ? `${activeTarget.emblemCode}.ex5` : "ExpertAdvisor.ex5");
  const releaseSizeLabel = formatBytesToKb(
    activeTarget?.latestRelease?.fileSizeBytes
  );
  const shortShaPrefix = releaseSha
    ? `${releaseSha.slice(0, 10)}...`
    : "SHA-256 Terdaftar";
  const consoleShaPreview = releaseSha
    ? `${releaseSha.slice(0, 18)}...${releaseSha.slice(-6)}`
    : "Terverifikasi saat rilis .ex5";
  const mt5Build =
    activeTarget?.latestRelease?.mt5MinBuild ??
    activeTarget?.mt5MinBuild ??
    BRAND_CONFIG.minMt5Build;
  const primarySlug = activeTarget?.slug ?? "quantgridpro-v6";
  const primaryEmblem = activeTarget?.emblemCode ?? "EX5";

  function handleTabKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) {
    if (safeTargets.length <= 1) return;
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") {
      nextIdx = (idx + 1) % safeTargets.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (idx - 1 + safeTargets.length) % safeTargets.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = safeTargets.length - 1;
    }
    if (nextIdx === null) return;
    event.preventDefault();
    setSelectedTargetIdx(nextIdx);
    setCopiedSha(false);
    const nextSlug = safeTargets[nextIdx]?.slug;
    if (nextSlug) {
      document.getElementById(`${uid}-tab-${nextSlug}`)?.focus();
    }
  }

  async function handleCopySha() {
    if (!releaseSha || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(releaseSha);
      setCopiedSha(true);
      window.setTimeout(() => setCopiedSha(false), 1800);
    } catch {
      setCopiedSha(false);
    }
  }

  return (
    <section
      data-mascot-section="pillars"
      data-section-visible="false"
      className="nx-sec03-studio relative overflow-hidden border-b border-[#1F231F]"
    >
      {/* Lapisan atmosfer cahaya studio + busur orbital chartreuse & horizon 3D obsidian seperti referensi */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Pendar atmosfer animasi halus compositor-only */}
        <div className="nx-sec03-aurora absolute inset-0 bg-[radial-gradient(ellipse_44%_36%_at_25%_26%,rgba(192,246,84,0.12),transparent_70%)]" />

        {/* Kurva orbital & lantai cakrawala gelap mengkilap penuh gaya referensi */}
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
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
              <stop offset="14%" stopColor="#080B07" stopOpacity="0.96" />
              <stop offset="58%" stopColor="#040504" stopOpacity="0.98" />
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

          {/* Busur cahaya langit atas melengkung dari kiri menuju tajuk kanan */}
          <path
            d="M -90 198 C 210 38, 630 22, 1020 142 C 1220 202, 1380 264, 1530 330"
            fill="none"
            stroke={`url(#${uid}-sky-arc)`}
            strokeWidth="1.4"
          />
          <path
            d="M -60 220 C 175 68, 520 52, 745 190"
            fill="none"
            stroke={`url(#${uid}-sky-arc)`}
            strokeWidth="6"
            opacity="0.22"
            filter={`url(#${uid}-neon-soft)`}
          />

          {/* Cincin elips menyilang di belakang panggung perisai 3D */}
          <path
            d="M -40 288 C 145 148, 525 142, 685 274 C 770 344, 590 412, 235 398"
            fill="none"
            stroke={`url(#${uid}-shield-loop)`}
            strokeWidth="1.35"
          />
          <path
            d="M -40 296 C 145 156, 525 150, 685 282"
            fill="none"
            stroke={`url(#${uid}-shield-loop)`}
            strokeWidth="7"
            opacity="0.16"
            filter={`url(#${uid}-neon-soft)`}
          />
          <path
            d="M 590 -18 C 910 18, 1235 128, 1525 275"
            fill="none"
            stroke={`url(#${uid}-sky-arc)`}
            strokeWidth="1.15"
            opacity="0.65"
          />

          {/* Panggung lantai obsidian 3D melengkung di antara Baris 1 & Baris 2 */}
          <path
            d="M -120 404 C 240 332, 920 338, 1560 426 L 1560 940 L -120 940 Z"
            fill={`url(#${uid}-stage-fill)`}
          />

          {/* Kilau rim specular neon hijau di punggung lantai obsidian */}
          <path
            d="M -120 404 C 240 332, 920 338, 1560 426"
            fill="none"
            stroke={`url(#${uid}-horizon-rim)`}
            strokeWidth="11"
            opacity="0.28"
            filter={`url(#${uid}-neon-soft)`}
          />
          <path
            d="M -120 404 C 240 332, 920 338, 1560 426"
            fill="none"
            stroke={`url(#${uid}-horizon-rim)`}
            strokeWidth="1.5"
          />

          {/* Lipatan gelombang lantai kedua melengkung ke kanan bawah */}
          <path
            d="M -100 462 C 340 398, 980 410, 1560 512"
            fill="none"
            stroke={`url(#${uid}-horizon-rim)`}
            strokeWidth="1.25"
            opacity="0.52"
          />
          <path
            d="M 960 422 C 1180 455, 1365 508, 1560 568"
            fill="none"
            stroke="#C8F970"
            strokeWidth="14"
            opacity="0.11"
            filter={`url(#${uid}-neon-soft)`}
          />

          {/* Gelombang energi chartreuse sudut kiri bawah (identik lekuk dasar referensi) */}
          <path
            d="M -90 858 C 115 765, 345 785, 585 908"
            fill="none"
            stroke={`url(#${uid}-bottom-wave)`}
            strokeWidth="20"
            opacity="0.34"
            filter={`url(#${uid}-neon-soft)`}
          />
          <path
            d="M -70 866 C 125 782, 335 802, 540 908"
            fill="none"
            stroke={`url(#${uid}-bottom-wave)`}
            strokeWidth="2.4"
            opacity="0.72"
          />

          {/* Pantulan lengkung sudut kanan bawah */}
          <path
            d="M 860 912 C 1100 792, 1300 744, 1545 718"
            fill="none"
            stroke={`url(#${uid}-horizon-rim)`}
            strokeWidth="10"
            opacity="0.22"
            filter={`url(#${uid}-neon-soft)`}
          />
          <path
            d="M 860 912 C 1100 792, 1300 744, 1545 718"
            fill="none"
            stroke={`url(#${uid}-horizon-rim)`}
            strokeWidth="1.35"
            opacity="0.55"
          />
        </svg>

        {/* Peredam lembut tepi atas & bawah agar transisi antar-section tetap menyatu alami */}
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#090A09]/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#090A09]/90 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Baris 1: Panggung Perisai 3D + Bingkai Portal Maskot Neon + Tajuk Editorial & CTA */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Kolom Kiri (5 kol): Visual Perisai & Server Stage (01-security-shield-server-stage.webp) */}
          <div className="nx-visual-stage nx-shield-stage-shell relative lg:col-span-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(ellipse_68%_60%_at_50%_46%,rgba(200,249,112,0.22),transparent_72%)] blur-2xl"
            />
            <div className="relative mx-auto max-w-xl">
              <div className="nx-visual-float group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/section03/01-security-shield-server-stage.webp"
                  alt="Panggung perisai verifikasi biner .ex5, panel SHA-256, dan node MetaTrader 5 NexaPip"
                  width={755}
                  height={465}
                  loading="eager"
                  decoding="sync"
                  className="nx-stage-shield-feather h-auto w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
              </div>

              {/* Strip data riil NexaPip terintegrasi di bawah panggung perisai */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#242D22] bg-[#0B0E0A]/82 px-3 py-2 font-mono text-[11px] shadow-[0_10px_28px_rgba(0,0,0,0.62)]">
                <span className="inline-flex items-center gap-1.5 text-[#C8F970]">
                  <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{shortShaPrefix}</span>
                </span>
                <span className="text-[#C3C8C2]">
                  {releaseFilename} ({releaseSizeLabel})
                </span>
                <span className="text-[#8E958E]">MT5 Build {mt5Build}+</span>
              </div>
            </div>
          </div>

          {/* Kolom Tengah (3 kol): Bingkai Portal Neon untuk Maskot 3D Roaming NexaPip */}
          <div className="flex justify-center lg:col-span-3">
            <div className="nx-portal-shell relative w-full max-w-[264px] rounded-2xl border border-[#C8F970]/70 bg-[radial-gradient(ellipse_at_50%_38%,rgba(200,249,112,0.16),rgba(10,13,10,0.72)_76%)] p-2.5 shadow-[0_0_34px_rgba(200,249,112,0.16),inset_0_1px_0_rgba(255,255,255,0.08)]">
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
                className="nx-spring-btn mt-2 flex min-h-[38px] items-center justify-between gap-2 rounded-xl border border-[#2D362B] bg-[#0B0E0A]/92 px-3 py-1.5 text-xs font-bold text-[#F4F6F4] hover:border-[#C8F970]/75 hover:text-[#C8F970]"
              >
                <span className="truncate font-mono">
                  NexaPip {primaryEmblem}
                </span>
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C8F970]/50 bg-[#141D0B] text-[#C8F970]">
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>

          {/* Kolom Kanan (4 kol): Tajuk Editorial, Ringkasan NexaPip, CTA Pill & Trust Badge */}
          <div className="lg:col-span-4">
            <div
              style={{ "--delay": "0ms" } as React.CSSProperties}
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
              style={{ "--delay": "90ms" } as React.CSSProperties}
              className="nx-sec-text mt-2 text-2xl font-bold tracking-tight text-[#F4F6F4] sm:text-3xl"
            >
              Integritas Biner .EX5 &amp;{" "}
              <span className="text-[#C8F970]">Kepemilikan Tanpa Batas</span>
            </h2>

            <p
              style={{ "--delay": "160ms" } as React.CSSProperties}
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
              style={{ "--delay": "220ms" } as React.CSSProperties}
              className="nx-sec-text mt-5 flex flex-wrap items-center gap-4"
            >
              <Link
                href="/market"
                className="nx-spring-btn inline-flex min-h-[42px] items-center gap-2.5 rounded-full border border-[#C8F970]/80 bg-[#12190D] px-5 py-2 text-xs font-bold text-[#F4F6F4] shadow-[0_0_22px_rgba(200,249,112,0.14)] hover:bg-[#C8F970] hover:text-[#090A09]"
              >
                <span>Pelajari Lebih Lanjut</span>
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#C8F970]/50 bg-[#090A09]/40">
                  <ArrowRight className="h-3 w-3 text-[#C8F970]" aria-hidden="true" />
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

        {/* Baris 2: 4 Kartu Pilar Interaktif Mengikuti Persis Referensi Visual */}
        <div
          className="nx-stagger-grid mt-12 grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-4"
          role="group"
          aria-label="Pilar Standar Kurasi NexaPip"
        >
          {CURATION_PILLARS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === activePillarIdx;
            return (
              <article
                key={item.id}
                className={`nx-stagger-item nx-spring-card relative flex flex-col justify-between rounded-2xl border p-5 ${
                  isActive
                    ? "border-[#C8F970]/85 bg-[radial-gradient(ellipse_at_top,rgba(200,249,112,0.16),rgba(13,18,12,0.84)_68%)] shadow-[0_0_34px_rgba(200,249,112,0.18),inset_0_1px_0_rgba(255,255,255,0.08)]"
                    : "border-[#242A23] bg-[#0B0E0B]/74 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-[#394238] hover:bg-[#111511]/84"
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

                <div className="mt-1.5 flex items-end justify-between gap-3">
                  <p className="text-xs leading-relaxed text-[#8E958E]">
                    {item.desc}
                  </p>
                  <Link
                    href={item.href}
                    aria-label={`Buka halaman ${item.title}`}
                    className={`nx-spring-btn relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isActive
                        ? "border-[#C8F970]/65 bg-[#1A2413] text-[#C8F970] hover:bg-[#C8F970] hover:text-[#090A09]"
                        : "border-[#2A3029] bg-[#161916] text-[#C3C8C2] hover:border-[#C8F970]/55 hover:text-[#C8F970]"
                    }`}
                  >
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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

        {/* Baris 3A: 4 Panel Telemetri Keamanan & Data Riil (Menggunakan Aset 07, 08, 09, 10) */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
          {/* Panel 1 (4 kol): Konsol Verifikasi .EX5 Live + Visual 07-binary-validation-console */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#242A23] bg-[#0A0D0A]/80 p-4 shadow-[inset_0_1px_0_rgba(200,249,112,0.08)] xl:col-span-4">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-[#1A1E1A] pb-2.5">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#F4F6F4]">
                  <Terminal className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
                  <span>Konsol Inspeksi .EX5</span>
                </div>
                {safeTargets.length > 0 && (
                  <div
                    role="tablist"
                    aria-label="Pilih produk untuk inspeksi checksum"
                    className="nx-tablist gap-1.5"
                  >
                    {safeTargets.map((item, idx) => {
                      const selected = idx === selectedTargetIdx;
                      return (
                        <button
                          key={item.id}
                          id={`${uid}-tab-${item.slug}`}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          tabIndex={selected ? 0 : -1}
                          onClick={() => {
                            setSelectedTargetIdx(idx);
                            setCopiedSha(false);
                          }}
                          onKeyDown={(e) => handleTabKeyDown(e, idx)}
                          className={`nx-tab min-h-[28px] rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                            selected
                              ? "bg-[#192313] text-[#C8F970]"
                              : "bg-[#121512] text-[#8E958E] hover:text-[#F4F6F4]"
                          }`}
                        >
                          {item.emblemCode}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="w-24 shrink-0 overflow-hidden rounded-lg border border-[#1E251D] bg-[#090B09]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/media/section03/07-binary-validation-console.webp"
                    alt="Pratinjau konsol terminal pemeriksaan biner .ex5"
                    width={345}
                    height={195}
                    loading="eager"
                    decoding="sync"
                    className="nx-asset-screen h-auto w-full object-contain"
                  />
                </div>

                {activeTarget ? (
                  <div
                    key={activeTarget.id}
                    role="tabpanel"
                    aria-labelledby={`${uid}-tab-${activeTarget.slug}`}
                    className="nx-route-swap min-w-0 flex-1 space-y-1 font-mono text-[11px]"
                  >
                    <p className="truncate text-[#F4F6F4]">
                      <span className="text-[#C8F970]">&gt;</span>{" "}
                      {releaseFilename}
                    </p>
                    <div className="flex items-center justify-between gap-1.5">
                      <p className="truncate text-[#C8F970]">{consoleShaPreview}</p>
                      {releaseSha && (
                        <button
                          type="button"
                          onClick={handleCopySha}
                          className="nx-spring-btn inline-flex min-h-[26px] shrink-0 items-center gap-1 rounded border border-[#263024] bg-[#131812] px-2 py-0.5 text-[11px] text-[#C3C8C2] hover:border-[#C8F970]/60 hover:text-[#C8F970]"
                        >
                          {copiedSha ? (
                            <>
                              <Check className="h-3 w-3 text-[#C8F970]" aria-hidden="true" />
                              <span>Disalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <p className="text-[#8E958E]">
                      {releaseSizeLabel} • Build MT5 {mt5Build}+
                    </p>
                  </div>
                ) : (
                  <p className="font-mono text-[11px] text-[#8E958E]">
                    Menunggu katalog rilis .ex5 diterbitkan.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3 space-y-1.5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#C8F970]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Status: Biner .EX5 Valid &amp; Bebas .MQ5</span>
              </p>
              <div
                aria-hidden="true"
                className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#171C16]"
              >
                <div className="h-full w-4/5 rounded-full bg-[#C8F970]" />
                <div className="nx-scan-beam absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#F4F6F4]/80 to-transparent" />
              </div>
            </div>
          </div>

          {/* Panel 2 (2 kol): Skor Integritas (08-security-score-gauge.webp) */}
          <div className="flex flex-col items-center justify-between rounded-2xl border border-[#242A23] bg-[#0A0D0A]/80 p-4 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] xl:col-span-2">
            <div className="nx-visual-float mx-auto w-28">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/section03/08-security-score-gauge.webp"
                alt="Dial skor integritas 100% terverifikasi biner .ex5 NexaPip"
                width={245}
                height={210}
                loading="eager"
                decoding="sync"
                className="nx-asset-screen h-auto w-full object-contain"
              />
            </div>
            <div className="mt-2 w-full border-t border-[#181C18] pt-2">
              <p className="font-mono text-[11px] font-bold text-[#C8F970]">
                100% Biner .EX5
              </p>
              <p className="font-mono text-[11px] text-[#8E958E]">
                Zero .EX4 / .MQ5
              </p>
            </div>
          </div>

          {/* Panel 3 (3 kol): Jaringan Broker Global (09-global-security-network.webp) + Simbol Nyata */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#242A23] bg-[#0A0D0A]/80 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] xl:col-span-3">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#F4F6F4]">
                  <Globe2 className="h-3.5 w-3.5 text-[#C8F970]" aria-hidden="true" />
                  Eksekusi Multi-Broker MT5
                </span>
                <span className="text-[#C8F970]">Hedging/Netting</span>
              </div>
              <div className="overflow-hidden rounded-xl border border-[#181D17] bg-[#090B09]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/section03/09-global-security-network.webp"
                  alt="Peta kompatibilitas infrastruktur broker MetaTrader 5 global NexaPip"
                  width={400}
                  height={225}
                  loading="eager"
                  decoding="sync"
                  className="nx-asset-screen h-24 w-full object-cover"
                />
              </div>
            </div>

            {activeTarget && (
              <div key={activeTarget.id} className="nx-route-swap mt-2.5 flex flex-wrap items-center gap-1.5">
                {activeTarget.symbols.slice(0, 4).map((sym) => (
                  <span
                    key={sym}
                    className="rounded border border-[#242A23] bg-[#121612] px-2 py-0.5 font-mono text-[11px] text-[#C3C8C2]"
                  >
                    {sym}
                  </span>
                ))}
                <span className="ml-auto font-mono text-[11px] text-[#8E958E]">
                  {activeTarget.timeframes.join("/")}
                </span>
              </div>
            )}
          </div>

          {/* Panel 4 (3 kol): Grafik Performa Candlestick (10-trading-candlestick-chart.webp) + Harga & Metrik */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#242A23] bg-[#0A0D0A]/80 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] xl:col-span-3">
            {activeTarget ? (
              <div key={activeTarget.id} className="nx-route-swap space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase text-[#C8F970]">
                      <TrendingUp className="h-3 w-3" aria-hidden="true" />
                      {CATEGORY_LABELS[activeTarget.category]}
                    </span>
                    <div className="truncate text-sm font-bold text-[#F4F6F4]">
                      {activeTarget.name}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-[#F4F6F4]">
                    {formatIdr(activeTarget.priceIdr)}
                  </span>
                </div>

                {activeTarget.totalTrades > 0 &&
                activeTarget.equitySparkline.length >= 2 ? (
                  <div className="h-16 w-full">
                    <EquitySparkline
                      values={activeTarget.equitySparkline}
                      height={64}
                    />
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-[#181D17] bg-[#090B09]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/media/section03/10-trading-candlestick-chart.webp"
                      alt="Grafik candlestick dan spektrum volume eksekusi MetaTrader 5"
                      width={285}
                      height={215}
                      loading="eager"
                      decoding="sync"
                      className="nx-asset-screen h-16 w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 border-t border-[#181C18] pt-2 font-mono text-[11px]">
                  <span className="text-[#C3C8C2]">
                    {activeTarget.featureCount} Fitur •{" "}
                    {activeTarget.parameterCount} Param
                  </span>
                  <Link
                    href={`/market/${primarySlug}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#C8F970] hover:text-[#D7FB94]"
                  >
                    <span>Detail</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-xs text-[#8E958E]">
                Menunggu data katalog produk NexaPip.
              </div>
            )}
          </div>
        </div>

        {/* Baris 3B: Dek Modul Verifikasi & Arsitektur 4-Pilar (Menggunakan Aset 03, 04, 05, 06, 11) */}
        <div className="mt-4 grid grid-cols-1 items-center gap-4 rounded-2xl border border-[#242A23] bg-[#0A0D0A]/84 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] lg:grid-cols-12">
          {/* Kiri (7 kol): 4 Kartu Modul Hardware & Kriptografi Interaktif (03, 04, 05, 06) */}
          <div
            className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7"
            role="group"
            aria-label="Modul inspeksi hardware dan biner NexaPip"
          >
            {VAULT_MODULES.map((mod, idx) => {
              const selected = idx === activeModuleIdx;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModuleIdx(idx)}
                  aria-pressed={selected}
                  className={`nx-spring-btn flex flex-col items-center justify-between rounded-xl border p-2.5 text-center transition-colors ${
                    selected
                      ? "border-[#C8F970]/75 bg-[#151D11] text-[#C8F970] shadow-[0_0_20px_rgba(200,249,112,0.12)]"
                      : "border-[#1D221D] bg-[#0F120F] text-[#C3C8C2] hover:border-[#343C33]"
                  }`}
                >
                  <div className="flex h-14 w-full items-center justify-center overflow-hidden rounded-lg bg-[#090B09]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mod.image}
                      alt={mod.alt}
                      width={mod.width}
                      height={mod.height}
                      loading="eager"
                      decoding="sync"
                      className="nx-asset-screen h-full w-full object-contain"
                    />
                  </div>
                  <span className="mt-2 font-mono text-[11px] font-semibold leading-tight">
                    {mod.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Kanan (5 kol): Strip Blueprint 4-Pilar (11-security-feature-cards.webp) + Catatan Aktif */}
          <div className="flex flex-col justify-between gap-2.5 lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-[#1C221B] bg-[#090B09] p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/section03/11-security-feature-cards.webp"
                alt="Ringkasan visual 4 pilar kurasi dan keaslian NexaPip"
                width={1640}
                height={210}
                loading="eager"
                decoding="sync"
                className="nx-asset-screen h-auto w-full object-contain"
              />
            </div>

            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <p
                key={`${activeModule.id}-${activePillar.id}`}
                className="nx-route-swap text-[11px] leading-relaxed text-[#C3C8C2]"
              >
                <span className="font-mono font-bold text-[#C8F970]">
                  {activeModule.title}:
                </span>{" "}
                {activeModule.note}
              </p>
              <Link
                href={`/market/${primarySlug}`}
                className="nx-spring-btn inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg border border-[#C8F970]/45 bg-[#141D0B] px-3 py-1 font-mono text-[11px] font-bold text-[#C8F970] hover:bg-[#C8F970] hover:text-[#090A09]"
              >
                <span>Inspeksi {primaryEmblem}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
