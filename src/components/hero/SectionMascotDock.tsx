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
