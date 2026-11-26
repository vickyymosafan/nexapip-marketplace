import { useId } from "react";

interface SectionMascotDockProps {
  id: string;
  label: string;
  className?: string;
  variant?: "default" | "portal" | "stage";
}

/**
 * Ruang dock khusus maskot pada setiap section halaman utama NexaPip.
 * Memastikan lintasan maskot melayang mendarat di zona aman yang terpisah dari teks dan kartu.
 */
export function SectionMascotDock({
  id,
  label,
  className = "",
  variant = "default",
}: SectionMascotDockProps) {
  const uid = useId().replace(/:/g, "");

  if (variant === "stage") {
    return (
      <div
        data-mascot-dock={id}
        data-dock-active="false"
        aria-hidden="true"
        className={`nx-mascot-dock-pad relative flex shrink-0 flex-col items-center justify-end overflow-visible p-2 select-none ${className}`}
      >
        {/* Pendar energi melingkar di sekitar landasan podium maskot */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 bottom-2 h-24 rounded-full bg-[radial-gradient(ellipse_74%_48%_at_50%_72%,rgba(200,249,112,0.26),rgba(136,204,34,0.08)_55%,transparent_78%)] blur-xl"
        />

        {/* Podium bundar 3D & cincin orbital chartreuse untuk maskot 3D roaming NexaPip */}
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 260 112"
          className="pointer-events-none relative z-0 -mb-2 w-full max-w-[248px]"
        >
          <defs>
            <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9ED93F" stopOpacity="0.15" />
              <stop offset="30%" stopColor="#D7FB94" stopOpacity="0.92" />
              <stop offset="70%" stopColor="#C8F970" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#9ED93F" stopOpacity="0.15" />
            </linearGradient>
            <linearGradient id={`${uid}-tier`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1A2217" />
              <stop offset="45%" stopColor="#0C0F0B" />
              <stop offset="100%" stopColor="#050605" />
            </linearGradient>
          </defs>

          {/* Cincin energi melingkar di bagian kaki-pinggang maskot */}
          <ellipse
            cx="130"
            cy="34"
            rx="108"
            ry="22"
            fill="none"
            stroke={`url(#${uid}-ring)`}
            strokeWidth="2.2"
            opacity="0.78"
            transform="rotate(-8 130 34)"
          />
          <ellipse
            cx="130"
            cy="42"
            rx="92"
            ry="17"
            fill="none"
            stroke={`url(#${uid}-ring)`}
            strokeWidth="1.2"
            opacity="0.45"
            transform="rotate(-5 130 42)"
          />

          {/* Lapisan podium logam obsidian 3D */}
          <ellipse cx="130" cy="86" rx="116" ry="20" fill="#050605" stroke="#2D3B28" strokeWidth="1" />
          <path
            d="M 28 74 L 28 84 A 102 18 0 0 0 232 84 L 232 74 Z"
            fill={`url(#${uid}-tier)`}
          />
          <ellipse
            cx="130"
            cy="74"
            rx="102"
            ry="17"
            fill="#10150E"
            stroke={`url(#${uid}-ring)`}
            strokeWidth="1.5"
          />
          <ellipse
            cx="130"
            cy="68"
            rx="78"
            ry="12"
            fill="#0A0E09"
            stroke="#C8F970"
            strokeOpacity="0.6"
            strokeWidth="1.2"
          />

          {/* Aksentuasi LED neon pada sisi podium */}
          <rect x="64" y="84" width="14" height="3.5" rx="1.5" fill="#C8F970" opacity="0.9" />
          <rect x="123" y="88" width="14" height="3.5" rx="1.5" fill="#D7FB94" opacity="0.95" />
          <rect x="182" y="84" width="14" height="3.5" rx="1.5" fill="#C8F970" opacity="0.9" />
        </svg>

        <span className="sr-only">{label}</span>
      </div>
    );
  }

  if (variant === "portal") {
    return (
      <div
        data-mascot-dock={id}
        data-dock-active="false"
        aria-hidden="true"
        className={`nx-mascot-dock-pad nx-mascot-dock-portal relative flex shrink-0 flex-col items-center justify-end overflow-hidden rounded-xl p-2 select-none ${className}`}
      >
        {/* Reticle sudut portal neon */}
        <span className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t border-l border-[#C8F970]/55" />
        <span className="pointer-events-none absolute top-2 right-2 h-2.5 w-2.5 border-t border-r border-[#C8F970]/55" />

        {/* Pendar cahaya studio di bawah landasan pedestal portal */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 bottom-0 h-20 rounded-full bg-[radial-gradient(ellipse_66%_52%_at_50%_75%,rgba(200,249,112,0.22),transparent_74%)] blur-md"
        />

        {/* Pedestal orbit 3D (12-orbit-platform.webp) sebagai landasan maskot roaming NexaPip */}
        <div className="pointer-events-none relative z-0 -mb-2 flex w-full max-w-[210px] items-end justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/section03/12-orbit-platform.webp"
            alt=""
            width={370}
            height={185}
            loading="eager"
            decoding="sync"
            className="nx-asset-pedestal h-auto w-full object-contain"
          />
        </div>

        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div
      data-mascot-dock={id}
      data-dock-active="false"
      aria-hidden="true"
      className={`nx-mascot-dock-pad relative mb-3 flex shrink-0 items-center justify-center rounded-2xl border border-dashed border-[#242A23] bg-[radial-gradient(circle_at_50%_48%,rgba(200,249,112,0.06),rgba(11,13,11,0.52)_72%)] p-2 select-none ${className}`}
    >
      <span className="pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t border-l border-[#354033]" />
      <span className="pointer-events-none absolute top-1.5 right-1.5 h-2.5 w-2.5 border-t border-r border-[#354033]" />
      <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2.5 w-2.5 border-b border-l border-[#354033]" />
      <span className="pointer-events-none absolute right-1.5 bottom-1.5 h-2.5 w-2.5 border-b border-r border-[#354033]" />
      <span className="nx-dock-pill absolute -bottom-3 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#242A23] bg-[#090A09] px-2 py-0.5 font-mono text-[11px] font-semibold whitespace-nowrap tracking-[0.06em] text-[#8E958E] uppercase shadow-[0_4px_12px_rgba(0,0,0,0.65)]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#C8F970]/75" />
        {label}
      </span>
    </div>
  );
}