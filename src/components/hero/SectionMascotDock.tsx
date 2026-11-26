interface SectionMascotDockProps {
  id: string;
  label: string;
  className?: string;
}

/**
 * Ruang dock khusus maskot pada setiap section halaman utama NexaPip.
 * Memastikan lintasan maskot melayang mendarat di zona aman yang terpisah dari teks dan kartu.
 */
export function SectionMascotDock({
  id,
  label,
  className = "",
}: SectionMascotDockProps) {
  return (
    <div
      data-mascot-dock={id}
      data-dock-active="false"
      aria-hidden="true"
      className={`nx-mascot-dock-pad relative flex shrink-0 items-end justify-center rounded-2xl border border-dashed border-[#1F231F] bg-[#0B0D0B]/45 p-2 select-none ${className}`}
    >
      <span className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 border-t border-l border-[#2D332C]" />
      <span className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 border-t border-r border-[#2D332C]" />
      <span className="nx-dock-pill rounded-full border border-[#1F231F] bg-[#090A09]/90 px-2.5 py-0.5 font-mono text-[11px] tracking-[0.14em] text-[#8E958E] uppercase">
        {label}
      </span>
    </div>
  );
}
