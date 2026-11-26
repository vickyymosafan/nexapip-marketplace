import { useId } from "react";
import { EMBLEM_ACCENT_STYLES } from "@/theme/theme";

interface EaEmblemProps {
  code: string;
  accent?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Lambang heksagonal faceted berestetika charcoal + chartreuse-lime ala inti diagram Orvyn.
 */
export function EaEmblem({ code, accent = "emerald", size = "md" }: EaEmblemProps) {
  const gradId = useId();
  const style = EMBLEM_ACCENT_STYLES[accent] ?? EMBLEM_ACCENT_STYLES.emerald;
  const dims =
    size === "sm"
      ? "h-12 w-12 text-xs"
      : size === "lg"
      ? "h-20 w-20 text-xl"
      : "h-14 w-14 text-sm";

  return (
    <div
      aria-hidden="true"
      className={`relative flex shrink-0 flex-col items-center justify-center ${dims}`}
    >
      <svg
        viewBox="0 0 64 64"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
      >
        <defs>
          <linearGradient id={gradId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1B1F1A" />
            <stop offset="55%" stopColor="#101210" />
            <stop offset="100%" stopColor="#171C15" />
          </linearGradient>
        </defs>
        <polygon
          points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5"
          fill={`url(#${gradId})`}
          stroke={style.stroke}
          strokeOpacity="0.65"
          strokeWidth="1.5"
        />
        <polygon
          points="32,8 52,19.5 52,44.5 32,56 12,44.5 12,19.5"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.08"
          strokeWidth="1"
        />
      </svg>

      <span className={`relative z-10 font-mono font-bold tracking-tight ${style.text}`}>
        {code}
      </span>
      <span className="relative z-10 mt-0.5 rounded bg-[#090A09]/85 px-1 py-0 font-mono text-[11px] font-semibold leading-tight tracking-wider text-[#C3C8C2]">
        EX5
      </span>
    </div>
  );
}
