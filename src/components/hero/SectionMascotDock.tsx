interface SectionMascotDockProps {
  id: string;
  label: string;
  className?: string;
  variant?: "default" | "portal";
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