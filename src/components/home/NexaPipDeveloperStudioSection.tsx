"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronsRight,
  Code2,
  Play,
  ShieldCheck,
  UploadCloud,
  X,
  Zap,
} from "lucide-react";
import { SectionMascotDock } from "@/components/hero/SectionMascotDock";

interface StudioMonitorTab {
  id: "editor" | "upload" | "validate" | "analytics" | "dashboard";
  label: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
}

const STUDIO_MONITOR_TABS: readonly StudioMonitorTab[] = [
  {
    id: "editor",
    label: "MetaEditor 5",
    title: "Kompilasi Biner .EX5 di MetaEditor 5",
    subtitle: "Pastikan EA dikompilasi bersih untuk arsitektur MetaTrader 5 64-bit.",
    image: "/media/section05/v2-03-metaeditor5-monitor.webp",
    alt: "Monitor MetaEditor 5 untuk kompilasi Expert Advisor .ex5",
  },
  {
    id: "upload",
    label: "Upload .EX5",
    title: "Unggah Berkas Biner & Preset .SET",
    subtitle: "Seret berkas .ex5 terkompilasi langsung ke meja kerja Studio NexaPip.",
    image: "/media/section05/v2-10-upload-dropzone.webp",
    alt: "Area unggah berkas .ex5 Studio Penjual NexaPip",
  },
  {
    id: "validate",
    label: "Validasi",
    title: "Verifikasi SHA-256 & Integritas Biner",
    subtitle: "Sistem menolak .ex4 dan mencatat hash SHA-256 unik setiap rilis.",
    image: "/media/section05/v2-07-validation-panel.webp",
    alt: "Panel validasi integritas biner .ex5 dan SHA-256",
  },
  {
    id: "analytics",
    label: "Analytics",
    title: "Statistik Performa & Kurva Backtest",
    subtitle: "Tampilkan metrik risiko, profit factor, dan histori pengujian real.",
    image: "/media/section05/v2-12-trading-analytics.webp",
    alt: "Panel analitik trading dan grafik candlestick MetaTrader 5",
  },
  {
    id: "dashboard",
    label: "Dashboard",
    title: "Kelola Produk & Riwayat Transaksi",
    subtitle: "Pantau penjualan lifetime IDR dan distribusi update ke pembeli.",
    image: "/media/section05/v2-13-product-dashboard.webp",
    alt: "Dashboard pengelolaan produk Expert Advisor NexaPip",
  },
] as const;

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Compile",
    description: "Bangun dan kompilasi EA Anda di MetaEditor 5 hingga menghasilkan biner .ex5.",
    primaryImg: "/media/section05/08-code-editor-panel.webp",
    primaryAlt: "Panel editor kode MQL5 MetaEditor 5",
    badgeImg: "/media/section05/09-compile-progress.webp",
    badgeAlt: "Indikator progres kompilasi biner .ex5",
  },
  {
    step: "02",
    title: "Validate",
    description: "Sistem memverifikasi signature .ex5, menolak .ex4, dan mengunci hash SHA-256.",
    primaryImg: "/media/section05/05-security-shield.webp",
    primaryAlt: "Perisai keamanan validasi biner .ex5",
    badgeImg: null,
    badgeAlt: "",
  },
  {
    step: "03",
    title: "Publish",
    description: "Produk Anda langsung tayang di katalog NexaPip dan siap diunduh pembeli.",
    primaryImg: "/media/section05/06-server-infrastructure.webp",
    primaryAlt: "Infrastruktur server distribusi rilis NexaPip",
    badgeImg: "/media/section05/11-publish-success-banner.webp",
    badgeAlt: "Banner publikasi rilis EA berhasil",
  },
] as const;

/**
 * Section 05 Beranda NexaPip:
 * Studio Penjual & Manajemen Rilis .EX5 dengan latar cyber-tech neon,
 * seluruh 12 aset non-maskot dari public/media/section05/,
 * serta maskot 3D roaming NexaPip pada SectionMascotDock id="studio".
 */
export function NexaPipDeveloperStudioSection() {
  const uid = useId().replace(/:/g, "");
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const [activeTabIdx, setActiveTabIdx] = useState(0);

  const activeTab = STUDIO_MONITOR_TABS[activeTabIdx] ?? STUDIO_MONITOR_TABS[0];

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

  function openTutorialDialog() {
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) {
      dlg.showModal();
    }
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, idx: number) {
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % STUDIO_MONITOR_TABS.length;
    else if (e.key === "ArrowLeft")
      next = (idx - 1 + STUDIO_MONITOR_TABS.length) % STUDIO_MONITOR_TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = STUDIO_MONITOR_TABS.length - 1;
    else return;

    e.preventDefault();
    setActiveTabIdx(next);
  }

  return (
    <section
      id="studio-penjual"
      data-mascot-section="studio"
      data-section-visible="false"
      aria-labelledby={`${uid}-heading`}
      className="nx-sec05-studio nx-section-seam relative overflow-hidden border-t border-[#1F231F]"
    >
      {/* Latar belakang candlestick cyber-tech halus */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1440 760"
        preserveAspectRatio="xMidYMid slice"
        className="nx-parallax-depth pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <defs>
          <linearGradient id={`${uid}-candle`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C8F970" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#C8F970" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <g stroke="#C8F970" strokeOpacity="0.18" strokeWidth="1.5">
          <line x1="1120" y1="70" x2="1120" y2="230" />
          <line x1="1175" y1="40" x2="1175" y2="210" />
          <line x1="1230" y1="95" x2="1230" y2="275" />
          <line x1="1285" y1="60" x2="1285" y2="245" />
          <line x1="1340" y1="110" x2="1340" y2="290" />
        </g>
        <g fill={`url(#${uid}-candle)`}>
          <rect x="1113" y="105" width="14" height="68" rx="2" />
          <rect x="1168" y="82" width="14" height="74" rx="2" />
          <rect x="1223" y="132" width="14" height="84" rx="2" />
          <rect x="1278" y="96" width="14" height="72" rx="2" />
          <rect x="1333" y="148" width="14" height="66" rx="2" />
        </g>
      </svg>

      <div className="nx-scroll-section-body relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        {/* Baris 1: Copy Editorial Kiri + Workstation Monitor & Maskot Kanan */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <div
              data-nx-reveal="text"
              style={{ "--delay": "0ms", "--nx-delay": "0ms" } as React.CSSProperties}
              className="nx-sec-text inline-flex items-center gap-2 rounded-full border border-[#C8F970]/35 bg-[#121611] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C8F970]"
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              05 // Developer Studio
            </div>

            <h2
              id={`${uid}-heading`}
              data-nx-reveal="heading"
              style={{ "--delay": "80ms", "--nx-delay": "80ms" } as React.CSSProperties}
              className="nx-sec-text mt-4 text-3xl font-extrabold tracking-tight text-[#F4F6F4] sm:text-4xl lg:leading-[1.12]"
            >
              Terbitkan &amp; Kelola Rilis{" "}
              <span className="text-[#C8F970]">.EX5</span> dalam Satu Meja Kerja
            </h2>

            <p
              data-nx-reveal="text"
              style={{ "--delay": "150ms", "--nx-delay": "150ms" } as React.CSSProperties}
              className="nx-sec-text mt-4 text-sm leading-relaxed text-[#C3C8C2] sm:text-base"
            >
              Gunakan MetaEditor 5 dan unggah file{" "}
              <code className="font-mono text-[#C8F970]">.ex5</code> dengan mudah.
              Validasi otomatis, keamanan SHA-256 berlapis, dan publikasi instan ke
              marketplace NexaPip.
            </p>

            <ul
              style={{ "--delay": "210ms" } as React.CSSProperties}
              className="nx-sec-text mt-5 space-y-2.5 text-sm text-[#D6DBD5]"
            >
              <li
                data-nx-reveal="left"
                style={{ "--nx-delay": "180ms" } as React.CSSProperties}
                className="flex items-center gap-2.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C8F970]/35 bg-[#151B12] text-[#C8F970]">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                Upload Cepat &amp; Harga Tunggal Lifetime IDR
              </li>
              <li
                data-nx-reveal="left"
                style={{ "--nx-delay": "240ms" } as React.CSSProperties}
                className="flex items-center gap-2.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C8F970]/35 bg-[#151B12] text-[#C8F970]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                Validasi Binary .ex5 Otomatis (Tolak .ex4)
              </li>
              <li
                data-nx-reveal="left"
                style={{ "--nx-delay": "300ms" } as React.CSSProperties}
                className="flex items-center gap-2.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C8F970]/35 bg-[#151B12] text-[#C8F970]">
                  <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                Publikasi Instan &amp; Update ke Koleksi Pembeli
              </li>
            </ul>

            <div
              data-nx-reveal="btn"
              style={{ "--delay": "270ms", "--nx-delay": "260ms" } as React.CSSProperties}
              className="nx-sec-text mt-7 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/admin"
                className="nx-spring-btn nx-btn-shine group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#C8F970] px-6 py-3 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
              >
                Buka Studio NexaPip
                <ArrowRight className="nx-btn-arrow h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={openTutorialDialog}
                className="nx-spring-btn inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#2D332C] bg-[#121512] px-5 py-3 text-sm font-semibold text-[#F4F6F4] transition-colors hover:border-[#C8F970]/55"
              >
                <Play className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
                Lihat Tutorial
              </button>
            </div>
          </div>

          {/* Kanan: Workstation Monitor + .ex5 Object + File Validated + Pedestal Maskot 3D */}
          <div
            data-nx-reveal="media"
            style={{ "--nx-delay": "120ms" } as React.CSSProperties}
            className="nx-visual-stage relative lg:col-span-7"
          >
            <div className="nx-sec05-stage nx-spring-card nx-card-sheen relative rounded-3xl border border-[#263022] bg-[#0B0E0A]/90 p-4 sm:p-6">
              <div
                aria-hidden="true"
                className="nx-sec05-aurora pointer-events-none absolute -inset-4 rounded-3xl bg-[radial-gradient(ellipse_at_60%_40%,rgba(200,249,112,0.16),transparent_65%)]"
              />

              {/* Tab Switcher Monitor Studio */}
              <div
                role="tablist"
                aria-label="Tampilan Meja Kerja Studio NexaPip"
                className="nx-mon-tablist relative z-10 mb-4 rounded-xl border border-[#21281E] bg-[#090B08] p-1"
              >
                {STUDIO_MONITOR_TABS.map((tab, idx) => {
                  const selected = idx === activeTabIdx;
                  return (
                    <button
                      key={tab.id}
                      id={`${uid}-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActiveTabIdx(idx)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`nx-mon-tab nx-spring-btn min-h-[38px] truncate rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        selected
                          ? "bg-[#192115] text-[#C8F970]"
                          : "text-[#A7AEA7] hover:text-[#F4F6F4]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Area Visual Workstation */}
              <div className="relative z-10 grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
                <div className="relative sm:col-span-8">
                  <div className="nx-photo-frame group overflow-hidden rounded-2xl border border-[#242D20] bg-[#070907] p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      key={activeTab.id}
                      src={activeTab.image}
                      alt={activeTab.alt}
                      width={520}
                      height={320}
                      className="nx-sec04-monitor-feather nx-photo-swap nx-photo-hover nx-media-zoom mx-auto h-52 w-full object-contain sm:h-64"
                    />
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#1D231B] pt-2.5">
                      <div>
                        <p className="text-xs font-bold text-[#F4F6F4]">{activeTab.title}</p>
                        <p className="text-[11px] text-[#9EA69E]">{activeTab.subtitle}</p>
                      </div>
                      <span className="shrink-0 rounded-full border border-[#C8F970]/35 bg-[#141A11] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#C8F970]">
                        MT5 64-bit
                      </span>
                    </div>
                  </div>
                </div>

                {/* Kolom Kanan Stage: Kartu File Validated + .ex5 Object + Pedestal Maskot 3D */}
                <div className="flex flex-col items-center justify-between gap-3 sm:col-span-4">
                  <div className="nx-visual-float group flex w-full items-center justify-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/media/section05/v2-04-ex5-file-object.webp"
                      alt="Objek biner .ex5 terverifikasi"
                      width={110}
                      height={90}
                      className="nx-sec04-card-art nx-photo-hover nx-media-zoom h-16 w-20 object-contain"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/media/section05/v2-02-file-validated-card.webp"
                      alt="Kartu status File Validated SHA-256 Verified"
                      width={160}
                      height={100}
                      className="nx-sec04-card-art nx-photo-hover nx-media-zoom h-16 w-28 object-contain"
                    />
                  </div>

                  <SectionMascotDock
                    id="studio"
                    variant="stage"
                    label="05 // Studio"
                    className="h-32 w-28 sm:h-36 sm:w-32"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Baris 2: Alur Kerja yang Sederhana (01 Compile -> 02 Validate -> 03 Publish) */}
        <div className="mt-10">
          <div
            data-nx-reveal="text"
            className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#2B3526] bg-[#10140F] px-3.5 py-1 font-mono text-[11px] font-semibold text-[#C8F970]"
          >
            Alur Kerja yang Sederhana
          </div>

          <div className="rounded-3xl border border-[#242D20] bg-[#0B0E0A]/95 p-4 sm:p-6">
            <div className="nx-stagger-grid grid grid-cols-1 items-center gap-4 lg:grid-cols-11">
              {WORKFLOW_STEPS.map((item, idx) => (
                <div key={item.step} className="contents">
                  <div
                    data-nx-reveal="card"
                    style={{ "--nx-delay": `${idx * 90}ms` } as React.CSSProperties}
                    className="nx-stagger-item nx-spring-card nx-card-sheen group flex items-center gap-4 rounded-2xl border border-[#1E251B] bg-[#0E120C] p-3.5 hover:border-[#C8F970]/45 lg:col-span-3"
                  >
                    <div className="nx-photo-frame relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#252E21] bg-[#070907] p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.primaryImg}
                        alt={item.primaryAlt}
                        width={96}
                        height={80}
                        className="nx-sec04-card-art nx-photo-hover nx-media-zoom h-full w-full object-contain"
                      />
                      {item.badgeImg ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.badgeImg}
                          alt={item.badgeAlt}
                          width={44}
                          height={32}
                          className="absolute bottom-1 right-1 h-7 w-9 rounded border border-[#C8F970]/35 bg-[#070907]/90 object-contain p-0.5"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded border border-[#C8F970]/45 bg-[#151D12] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#C8F970]">
                          {item.step}
                        </span>
                        <h3 className="text-base font-bold text-[#F4F6F4]">{item.title}</h3>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#A7AEA7]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {idx < WORKFLOW_STEPS.length - 1 ? (
                    <div
                      aria-hidden="true"
                      className="hidden items-center justify-center text-[#C8F970]/70 lg:col-span-1 lg:flex"
                    >
                      <ChevronsRight className="h-6 w-6" />
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Native Tutorial Studio Penjual */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby={`${uid}-dialog-title`}
        className="m-auto w-[min(92vw,42rem)] rounded-3xl border border-[#2B3526] bg-[#0C0F0B] p-0 text-[#F4F6F4] backdrop:bg-black/75"
      >
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C8F970]">
                Panduan Rilis .EX5 NexaPip
              </p>
              <h3 id={`${uid}-dialog-title`} className="mt-1 text-xl font-bold text-[#F4F6F4]">
                Langkah Publikasi Expert Advisor
              </h3>
            </div>
            <form method="dialog">
              <button
                type="submit"
                aria-label="Tutup tutorial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2B3526] bg-[#131712] text-[#D6DBD5] hover:border-[#C8F970]/50 hover:text-[#F4F6F4]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <ol className="mt-5 space-y-3 text-sm text-[#C3C8C2]">
            <li className="flex items-start gap-3 rounded-2xl border border-[#1E251B] bg-[#10140F] p-3.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F970]" aria-hidden="true" />
              <span>
                <strong className="text-[#F4F6F4]">1. Compile di MetaEditor 5:</strong>{" "}
                Pastikan tidak ada error dan hasil akhir berupa berkas biner{" "}
                <code className="font-mono text-[#C8F970]">.ex5</code> (bukan{" "}
                <code className="font-mono">.mq5</code> atau{" "}
                <code className="font-mono">.ex4</code>).
              </span>
            </li>
            <li className="flex items-start gap-3 rounded-2xl border border-[#1E251B] bg-[#10140F] p-3.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F970]" aria-hidden="true" />
              <span>
                <strong className="text-[#F4F6F4]">2. Verifikasi &amp; Hash SHA-256:</strong>{" "}
                Unggah di Studio Penjual untuk pemeriksaan signature biner dan pencatatan
                hash SHA-256 otomatis.
              </span>
            </li>
            <li className="flex items-start gap-3 rounded-2xl border border-[#1E251B] bg-[#10140F] p-3.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F970]" aria-hidden="true" />
              <span>
                <strong className="text-[#F4F6F4]">3. Publikasi Lifetime IDR:</strong>{" "}
                Tetapkan harga tunggal dalam Rupiah dan sertakan preset{" "}
                <code className="font-mono text-[#C8F970]">.set</code> agar pembeli siap
                pasang.
              </span>
            </li>
          </ol>

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <form method="dialog">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#2D332C] bg-[#141813] px-5 py-2.5 text-sm font-semibold text-[#F4F6F4]"
              >
                Tutup
              </button>
            </form>
            <Link
              href="/admin"
              className="nx-spring-btn nx-btn-shine group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#C8F970] px-5 py-2.5 text-sm font-bold text-[#090A09] hover:bg-[#D7FB94]"
            >
              Masuk ke Studio
              <ArrowRight className="nx-btn-arrow h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </dialog>
    </section>
  );
}
