import { useId } from "react";
import { BRAND_CONFIG } from "@/shared/brand";

/**
 * Jalur vektor kanonik logo NexaPip ("The Precision Nexus N") pada grid optik 48x48:
 * - leftBlade: Monolit kiri & diagonal atas berpotongan miring 45 derajat (Alabaster / currentColor),
 *   sejajar presisi y = 7..41 dan x = 6..14.2.
 * - rightBlade: Diagonal bawah & pilar breakout kanan penuh (y = 7..41, x = 33.8..42),
 *   terpisah kanal presisi 3.5 unit tepat di pusat optik (24, 24) dengan puncak bevel 45 derajat (Chartreuse-Lime).
 * - peakFacet: Faset kilau prisma di puncak kanan atas sebagai aksen pip presisi.
 */
export const NEXAPIP_MARK_PATHS = {
  leftBlade: "M6 41V12L11 7H17.5L26.2 20.6L21.2 26.8L14.2 16V36.2L9.4 41H6Z",
  rightBlade:
    "M23.2 29.9L28.2 23.7L33.8 32.5V12.2L39 7H42V36L37 41H30.5L23.2 29.9Z",
  peakFacet: "M33.8 12.2L39 7H42V14.2L33.8 22.4V12.2Z",
} as const;

interface BrandMarkProps {
  size?: number;
  variant?: "mark" | "badge";
  className?: string;
  decorative?: boolean;
}

/**
 * Emblem geometris resmi NexaPip.
 * Menggunakan useId() untuk namespace gradien SVG agar aman dirender berulang di satu halaman.
 */
export function BrandMark({
  size = 28,
  variant = "mark",
  className = "",
  decorative = true,
}: BrandMarkProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");
  const limeGradId = `nx-lime-${uid}`;
  const facetGradId = `nx-facet-${uid}`;
  const tileGradId = `nx-tile-${uid}`;
  const rimGradId = `nx-rim-${uid}`;

  const a11yProps = decorative
    ? { "aria-hidden": true as const }
    : { role: "img" as const, "aria-label": `Logo ${BRAND_CONFIG.name}` };

  if (variant === "badge") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`.trim()}
        {...a11yProps}
      >
        <defs>
          <linearGradient
            id={tileGradId}
            x1="6"
            y1="4"
            x2="58"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#181D17" />
            <stop offset="55%" stopColor="#0E110E" />
            <stop offset="100%" stopColor="#121810" />
          </linearGradient>
          <linearGradient
            id={rimGradId}
            x1="8"
            y1="6"
            x2="56"
            y2="58"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#354033" />
            <stop offset="48%" stopColor="#232922" />
            <stop offset="100%" stopColor="#C8F970" stopOpacity="0.58" />
          </linearGradient>
          <linearGradient
            id={limeGradId}
            x1="24"
            y1="41"
            x2="42"
            y2="7"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#94D934" />
            <stop offset="55%" stopColor="#C8F970" />
            <stop offset="100%" stopColor="#E1FFA3" />
          </linearGradient>
          <linearGradient
            id={facetGradId}
            x1="34"
            y1="7"
            x2="42"
            y2="22"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F2FFD1" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C8F970" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill={`url(#${tileGradId})`}
          stroke={`url(#${rimGradId})`}
          strokeWidth="1.5"
        />
        <g transform="translate(11.84 11.84) scale(0.84)">
          <path d={NEXAPIP_MARK_PATHS.leftBlade} fill="currentColor" />
          <path d={NEXAPIP_MARK_PATHS.rightBlade} fill={`url(#${limeGradId})`} />
          <path d={NEXAPIP_MARK_PATHS.peakFacet} fill={`url(#${facetGradId})`} />
        </g>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`.trim()}
      {...a11yProps}
    >
      <defs>
        <linearGradient
          id={limeGradId}
          x1="24"
          y1="41"
          x2="42"
          y2="7"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#94D934" />
          <stop offset="55%" stopColor="#C8F970" />
          <stop offset="100%" stopColor="#E1FFA3" />
        </linearGradient>
        <linearGradient
          id={facetGradId}
          x1="34"
          y1="7"
          x2="42"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F2FFD1" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#C8F970" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path d={NEXAPIP_MARK_PATHS.leftBlade} fill="currentColor" />
      <path d={NEXAPIP_MARK_PATHS.rightBlade} fill={`url(#${limeGradId})`} />
      <path d={NEXAPIP_MARK_PATHS.peakFacet} fill={`url(#${facetGradId})`} />
    </svg>
  );
}

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  badge?: boolean;
  subtitle?: string;
  className?: string;
}

const LOGO_SIZE_MAP = {
  sm: { mark: 24, badge: 28, text: "text-base", pip: "h-1.5 w-1.5", gap: "gap-2" },
  md: { mark: 28, badge: 32, text: "text-lg", pip: "h-[7px] w-[7px]", gap: "gap-2.5" },
  lg: { mark: 36, badge: 42, text: "text-xl", pip: "h-2 w-2", gap: "gap-3" },
} as const;

/**
 * Lockup horizontal resmi NexaPip: Emblem Precision Nexus N + Wordmark arsitektural + aksen pip berlian.
 */
export function BrandLogo({
  size = "md",
  badge = true,
  subtitle,
  className = "",
}: BrandLogoProps) {
  const dims = LOGO_SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center ${dims.gap} ${className}`.trim()}>
      <BrandMark
        size={badge ? dims.badge : dims.mark}
        variant={badge ? "badge" : "mark"}
        className="text-[#F4F6F4] transition-transform duration-200 group-hover:scale-[1.03]"
      />
      <span className="flex flex-col leading-none">
        <span
          className={`inline-flex items-baseline font-extrabold tracking-[-0.03em] text-[#F4F6F4] ${dims.text}`}
        >
          <span>Nexa</span>
          <span className="text-[#F4F6F4]">Pip</span>
          <span
            aria-hidden="true"
            className={`ml-1 inline-block ${dims.pip} rotate-45 rounded-[1px] bg-[#C8F970] shadow-[0_0_10px_rgba(200,249,112,0.55)]`}
          />
        </span>
        {subtitle && (
          <span className="mt-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8E958E]">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}

interface HexCoreBadgeProps {
  isAnimating?: boolean;
  stepIndex?: number;
}

/**
 * Inti heksagonal marketplace NexaPip pada diagram alur belanja & distribusi .ex5,
 * memusatkan emblem kanonik NexaPip di titik fokus sirkuit.
 */
export function HexCoreBadge({
  isAnimating = false,
  stepIndex = 0,
}: HexCoreBadgeProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");
  const outerId = `nx-core-outer-${uid}`;
  const innerId = `nx-core-inner-${uid}`;
  const limeId = `nx-core-lime-${uid}`;
  const facetId = `nx-core-facet-${uid}`;

  return (
    <div
      aria-hidden="true"
      className="relative flex h-36 w-36 flex-col items-center justify-center sm:h-44 sm:w-44"
    >
      <div
        className={`absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(200,249,112,0.36)_0%,rgba(200,249,112,0.09)_46%,transparent_72%)] blur-xl transition-opacity duration-500 ${
          isAnimating ? "nx-core-halo" : "opacity-55"
        }`}
      />
      <svg
        viewBox="0 0 140 140"
        className={`relative h-full w-full drop-shadow-[0_0_28px_rgba(200,249,112,0.24)] transition-transform duration-500 ${
          isAnimating ? "scale-[1.015]" : ""
        }`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id={outerId}
            x1="18"
            y1="14"
            x2="122"
            y2="126"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#2A2F29" />
            <stop offset="50%" stopColor="#121512" />
            <stop offset="100%" stopColor="#252C22" />
          </linearGradient>
          <linearGradient
            id={innerId}
            x1="28"
            y1="24"
            x2="112"
            y2="116"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#1E231D" />
            <stop offset="55%" stopColor="#101210" />
            <stop offset="100%" stopColor="#1D2617" />
          </linearGradient>
          <linearGradient
            id={limeId}
            x1="24"
            y1="41"
            x2="42"
            y2="7"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#94D934" />
            <stop offset="55%" stopColor="#C8F970" />
            <stop offset="100%" stopColor="#E1FFA3" />
          </linearGradient>
          <linearGradient
            id={facetId}
            x1="34"
            y1="7"
            x2="42"
            y2="22"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F2FFD1" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#C8F970" stopOpacity="0" />
          </linearGradient>
        </defs>

        <circle
          cx="70"
          cy="70"
          r="66"
          stroke="#C8F970"
          strokeOpacity="0.3"
          strokeWidth="1"
          strokeDasharray="6 10"
          className={isAnimating ? "nx-orbit-ring" : ""}
        />
        <circle
          cx="70"
          cy="70"
          r="59"
          stroke="#4E5B3E"
          strokeOpacity="0.45"
          strokeWidth="0.9"
          strokeDasharray="2 7"
          className={isAnimating ? "nx-counter-orbit" : ""}
        />

        <polygon
          points="70,8 124,39 124,101 70,132 16,101 16,39"
          fill={`url(#${outerId})`}
          stroke="#394435"
          strokeWidth="1.5"
        />
        <polygon
          points="70,17 116,43.5 116,96.5 70,123 24,96.5 24,43.5"
          fill={`url(#${innerId})`}
          stroke="#C8F970"
          strokeOpacity={isAnimating ? "0.62" : "0.4"}
          strokeWidth="1.25"
        />

        {/* Logo kanonik NexaPip terpusat di inti heksagonal */}
        <g transform="translate(36.4 36.4) scale(1.4)">
          <path d={NEXAPIP_MARK_PATHS.leftBlade} fill="#F4F6F4" />
          <path
            d={NEXAPIP_MARK_PATHS.rightBlade}
            fill={`url(#${limeId})`}
            style={{ opacity: 0.92 + (stepIndex % 2) * 0.08 }}
          />
          <path d={NEXAPIP_MARK_PATHS.peakFacet} fill={`url(#${facetId})`} />
        </g>
      </svg>

      <span className="mt-1 rounded-full border border-[#283123] bg-[#0B0D0B]/95 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-[0.12em] text-[#C8F970] shadow-md">
        NEXAPIP 0{stepIndex + 1}/04
      </span>
    </div>
  );
}
