import { type CSSProperties, useId } from "react";
import Link from "next/link";
import { ChevronRight, Handshake, ShieldCheck, Zap } from "lucide-react";
import { BRAND_CONFIG } from "@/shared/brand";
import { BrandMark } from "./BrandMark";

interface FooterLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterColumn {
  title: string;
  links: readonly FooterLinkItem[];
}

const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    title: "Produk",
    links: [
      { label: "Semua EA", href: "/market" },
      { label: "Emas / XAUUSD", href: "/market?category=GOLD_XAUUSD" },
      { label: "Scalper ECN", href: "/market?category=SCALPER" },
      { label: "QuantGridPro v6", href: "/market/quantgridpro-v6" },
      { label: "ScalpZone EA v5", href: "/market/scalpzone-ea-v5" },
    ],
  },
  {
    title: "Marketplace",
    links: [
      { label: "Cara Membeli", href: "/#alur-belanja" },
      { label: "Standar .EX5", href: "/#standar-ex5" },
      { label: "Studio Penjual", href: "/admin" },
      { label: "Koleksi Saya", href: "/library" },
    ],
  },
  {
    title: "Dukungan",
    links: [
      { label: "Masuk Akun", href: "/login" },
      { label: "Daftar Pembeli", href: "/register" },
      { label: "Kontak Kami", href: "mailto:halo@nexapip.id", external: true },
      { label: "Katalog Unggulan", href: "/#katalog-unggulan" },
    ],
  },
  {
    title: "Legal & Keamanan",
    links: [
      { label: "Validasi SHA-256", href: "/#standar-ex5" },
      { label: "Pembayaran Mayar", href: "/#alur-belanja" },
      { label: "Rilis & Studio .EX5", href: "/#studio-penjual" },
      { label: "Lisensi Lifetime", href: "/library" },
    ],
  },
] as const;

const SOCIAL_LINKS = [
  {
    id: "youtube",
    label: "YouTube NexaPip",
    href: "https://youtube.com/@nexapip",
  },
  {
    id: "telegram",
    label: "Telegram NexaPip",
    href: "https://t.me/nexapip",
  },
  {
    id: "discord",
    label: "Discord NexaPip",
    href: "https://discord.gg/nexapip",
  },
  {
    id: "x",
    label: "X NexaPip",
    href: "https://x.com/nexapip",
  },
  {
    id: "linkedin",
    label: "LinkedIn NexaPip",
    href: "https://linkedin.com/company/nexapip",
  },
] as const;

type SocialId = (typeof SOCIAL_LINKS)[number]["id"];

/* Koordinat perspektif 3D sejati untuk lantai grid cyber (titik hilang 720, -110) */
const FLOOR_VP_X = 720;
const FLOOR_VP_Y = -110;
const FLOOR_HORIZON_Y = 38;
const FLOOR_BOTTOM_Y = 260;
const FLOOR_HORIZON_T =
  (FLOOR_HORIZON_Y - FLOOR_VP_Y) / (FLOOR_BOTTOM_Y - FLOOR_VP_Y);

const PERSPECTIVE_RAYS = Array.from({ length: 19 }, (_, idx) => {
  const bottomX = -576 + idx * 144;
  const topX = Number(
    (FLOOR_VP_X + (bottomX - FLOOR_VP_X) * FLOOR_HORIZON_T).toFixed(1)
  );
  return {
    id: idx,
    x1: topX,
    y1: FLOOR_HORIZON_Y,
    x2: bottomX,
    y2: FLOOR_BOTTOM_Y,
    featured: idx === 5 || idx === 7 || idx === 9 || idx === 11 || idx === 13,
  };
});

const PERSPECTIVE_HORIZONTALS = [42, 54, 70, 92, 120, 156, 200, 248] as const;

function SocialIcon({ id }: { id: SocialId }) {
  switch (id) {
    case "youtube":
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19 26.2 26.2 0 0 0 2 12a26.2 26.2 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26.2 26.2 0 0 0 22 12a26.2 26.2 0 0 0-.42-4.81Z"
            fill="currentColor"
          />
          <path d="M10 15.15V8.85L15.4 12 10 15.15Z" fill="#0B0F0A" />
        </svg>
      );
    case "telegram":
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-[19px] w-[19px]"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M21.35 4.46a1 1 0 0 0-1.08-.15L3.16 11.1a1 1 0 0 0 .06 1.88l4.18 1.38 1.62 5.02a1 1 0 0 0 1.67.38l2.43-2.42 4.35 3.18a1 1 0 0 0 1.56-.59l2.63-14.37a1 1 0 0 0-.31-1.1ZM17.6 8.3l-7.24 6.55-.64 2.58-.98-3.04 8.86-6.09Z"
            fill="currentColor"
          />
        </svg>
      );
    case "discord":
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M19.27 5.33A17.2 17.2 0 0 0 15.1 4a.07.07 0 0 0-.07.03c-.18.32-.38.75-.52 1.08a15.9 15.9 0 0 0-5.02 0c-.14-.34-.35-.76-.53-1.08A.07.07 0 0 0 8.9 4a17.1 17.1 0 0 0-4.17 1.33.06.06 0 0 0-.03.02C2.04 9.33 1.31 13.21 1.67 17.04a.08.08 0 0 0 .03.05 17.3 17.3 0 0 0 5.19 2.63.07.07 0 0 0 .08-.03c.4-.55.75-1.13 1.05-1.74a.07.07 0 0 0-.04-.1 11.4 11.4 0 0 1-1.63-.78.07.07 0 0 1-.01-.12c.11-.08.22-.17.32-.25a.07.07 0 0 1 .07-.01c3.42 1.57 7.12 1.57 10.5 0a.07.07 0 0 1 .08.01c.1.08.21.17.32.25a.07.07 0 0 1-.01.12c-.52.31-1.06.57-1.63.78a.07.07 0 0 0-.04.1c.31.61.66 1.19 1.05 1.74a.07.07 0 0 0 .08.03 17.2 17.2 0 0 0 5.2-2.63.07.07 0 0 0 .03-.05c.43-4.43-.72-8.28-3.04-11.69a.05.05 0 0 0-.02-.02ZM8.52 14.7c-1.02 0-1.87-.94-1.87-2.1 0-1.15.83-2.1 1.87-2.1 1.05 0 1.89.95 1.87 2.1 0 1.16-.83 2.1-1.87 2.1Zm6.96 0c-1.02 0-1.87-.94-1.87-2.1 0-1.15.83-2.1 1.87-2.1 1.05 0 1.89.95 1.87 2.1 0 1.16-.82 2.1-1.87 2.1Z"
            fill="currentColor"
          />
        </svg>
      );
    case "x":
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px]"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M17.53 3.5h2.96l-6.46 7.38 7.6 10.12h-5.95l-4.66-6.1-5.34 6.1H2.72l6.91-7.9L2.34 3.5h6.1l4.21 5.57 4.88-5.57Zm-1.04 15.72h1.64L7.56 5.19H5.8l10.69 14.03Z"
            fill="currentColor"
          />
        </svg>
      );
    case "linkedin":
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px]"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M6.94 8.5a1.94 1.94 0 1 1 0-3.88 1.94 1.94 0 0 1 0 3.88ZM5.25 19.5V9.94h3.38V19.5H5.25Zm5.55 0V9.94h3.24v1.31h.05c.45-.86 1.56-1.76 3.21-1.76 3.43 0 4.06 2.26 4.06 5.2v4.81h-3.38v-4.26c0-1.02-.02-2.33-1.42-2.33-1.42 0-1.64 1.11-1.64 2.25v4.34H10.8Z"
            fill="currentColor"
          />
        </svg>
      );
  }
}

function MetaTrader5Emblem({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="2 2 40 40"
      className="h-10 w-10 shrink-0 drop-shadow-[0_0_10px_rgba(56,189,248,0.34)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-mt5-green`} x1="12" y1="4" x2="32" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="55%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
        <linearGradient id={`${uid}-mt5-gold`} x1="4" y1="20" x2="22" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${uid}-mt5-blue`} x1="22" y1="20" x2="40" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="55%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <radialGradient id={`${uid}-mt5-core`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#1E2924" />
          <stop offset="100%" stopColor="#080B09" />
        </radialGradient>
      </defs>

      {/* Cincin inti penghubung ketiga figur */}
      <circle
        cx="22"
        cy="23"
        r="11.5"
        fill={`url(#${uid}-mt5-core)`}
        stroke="#E2E8F0"
        strokeOpacity="0.24"
        strokeWidth="1.2"
      />

      {/* Figur & busur hijau (atas) */}
      <circle cx="22" cy="8.2" r="3.4" fill={`url(#${uid}-mt5-green)`} />
      <path
        d="M12.5 16.5C15.1 12.8 18.4 11.4 22 11.4C25.6 11.4 28.9 12.8 31.5 16.5C29.4 17.9 27.6 18.1 26.2 16.4C24.8 14.9 23.5 14.4 22 14.4C20.5 14.4 19.2 14.9 17.8 16.4C16.4 18.1 14.6 17.9 12.5 16.5Z"
        fill={`url(#${uid}-mt5-green)`}
      />

      {/* Figur & busur emas-kuning (kiri bawah) */}
      <circle cx="9.6" cy="30.2" r="3.4" fill={`url(#${uid}-mt5-gold)`} />
      <path
        d="M11.6 19.2C9.5 22.8 9.6 26.8 12.1 30.1C14.7 33.4 18.3 34.7 21.8 34.3C21.5 31.8 20.5 30.6 18.4 30.1C16.2 29.6 14.8 28.1 14.4 26.1C13.9 23.8 14.2 21.6 11.6 19.2Z"
        fill={`url(#${uid}-mt5-gold)`}
      />

      {/* Figur & busur biru-sian (kanan bawah) */}
      <circle cx="34.4" cy="30.2" r="3.4" fill={`url(#${uid}-mt5-blue)`} />
      <path
        d="M32.4 19.2C34.5 22.8 34.4 26.8 31.9 30.1C29.3 33.4 25.7 34.7 22.2 34.3C22.5 31.8 23.5 30.6 25.6 30.1C27.8 29.6 29.2 28.1 29.6 26.1C30.1 23.8 29.8 21.6 32.4 19.2Z"
        fill={`url(#${uid}-mt5-blue)`}
      />

      {/* Simbol angka 5 presisi di pusat emblem */}
      <path
        d="M25.4 18.5H19.4L18.9 22.2C19.6 21.8 20.5 21.5 21.6 21.5C24 21.5 25.7 22.9 25.7 25C25.7 27.2 23.9 28.6 21.4 28.6C19.5 28.6 18.1 27.8 17.5 26.7L19 25.6C19.5 26.4 20.3 26.9 21.4 26.9C22.7 26.9 23.6 26.1 23.6 25C23.6 23.9 22.7 23.1 21.3 23.1C20.4 23.1 19.7 23.5 19.2 24L17.4 23.5L18.1 17H25.4V18.5Z"
        fill="#F4F6F4"
      />
    </svg>
  );
}

export function SiteFooter() {
  const uid = useId().replace(/:/g, "");
  const year = new Date().getFullYear();

  return (
    <footer className="nx-footer-neon-shell nx-section-seam relative overflow-hidden border-t border-[#161E14] text-sm text-[#C3C8C2]">
      {/* Lapisan 1: Jejak sirkuit neon atas & samping (garis 45° kanan-atas & tepi kiri) */}
      <div
        aria-hidden="true"
        className="nx-footer-decor pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden"
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMin slice"
          className="nx-parallax-depth h-full w-full"
        >
          <defs>
            <linearGradient id={`${uid}-top-rail`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C8F970" stopOpacity="0.2" />
              <stop offset="22%" stopColor="#EEFFD1" stopOpacity="1" />
              <stop offset="68%" stopColor="#C8F970" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#A6E63A" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id={`${uid}-left-trace`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9ED93F" stopOpacity="0.06" />
              <stop offset="42%" stopColor="#C8F970" stopOpacity="0.34" />
              <stop offset="80%" stopColor="#9ED93F" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#9ED93F" stopOpacity="0" />
            </linearGradient>
            <radialGradient id={`${uid}-tr-flare`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F4FFDF" stopOpacity="0.95" />
              <stop offset="32%" stopColor="#C8F970" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#C8F970" stopOpacity="0" />
            </radialGradient>
            <filter id={`${uid}-circuit-blur`} x="-20%" y="-40%" width="140%" height="180%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
          </defs>

          {/* Garis sirkuit horizontal halus di margin atas */}
          <path
            d="M 0 34 H 1440"
            fill="none"
            stroke="#5D7D36"
            strokeOpacity="0.2"
            strokeWidth="1"
          />
          <path
            d="M 0 60 H 276 L 302 36 H 1040 L 1066 58 H 1244"
            fill="none"
            stroke="#6F943E"
            strokeOpacity="0.22"
            strokeWidth="1"
          />

          {/* Garis sirkuit chamfer 45° halus di tepi kiri */}
          <path
            d="M 88 34 L 12 132 V 332 L 42 368"
            fill="none"
            stroke={`url(#${uid}-left-trace)`}
            strokeWidth="1.2"
          />
          <path
            d="M 0 214 H 26 L 44 232 V 396"
            fill="none"
            stroke="#5A7A32"
            strokeOpacity="0.24"
            strokeWidth="1"
          />
          <path
            d="M 122 60 H 46 L 26 84 V 296"
            fill="none"
            stroke={`url(#${uid}-left-trace)`}
            strokeWidth="1"
            opacity="0.65"
          />

          {/* Tick mikro sirkuit gelap di margin kanan atas */}
          <path
            d="M 1110 24 H 1272 L 1294 0"
            fill="none"
            stroke="#5E7E36"
            strokeOpacity="0.26"
            strokeWidth="1"
          />
          <path
            d="M 1148 56 H 1244 L 1268 32 H 1330"
            fill="none"
            stroke="#6A8E3B"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
          <path
            d="M 1252 112 H 1340 L 1396 56 H 1448"
            fill="none"
            stroke="#8AC73A"
            strokeOpacity="0.3"
            strokeWidth="1"
          />

          {/* Rel laser neon bertingkat 45° kanan-atas (tajam menyatu ke sudut kanan-atas kartu) */}
          <path
            d="M 1206 94 H 1304 L 1362 36 H 1450"
            fill="none"
            stroke="#C8F970"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.38"
            filter={`url(#${uid}-circuit-blur)`}
          />
          <path
            d="M 1206 94 H 1304 L 1362 36 H 1450"
            fill="none"
            stroke={`url(#${uid}-top-rail)`}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Kilau titik panas tepat di atas sudut kanan-atas kartu */}
          <ellipse
            cx="1270"
            cy="94"
            rx="42"
            ry="13"
            fill={`url(#${uid}-tr-flare)`}
            opacity="0.72"
          />
        </svg>
      </div>

      {/* Lapisan 2: Lantai Grid Cyber Perspektif 3D + Kolam Cahaya Underglow Chartreuse */}
      <div
        aria-hidden="true"
        className="nx-footer-decor pointer-events-none absolute inset-x-0 bottom-0 h-[150px] overflow-hidden sm:h-[185px] lg:h-[210px]"
      >
        <div className="nx-footer-floor-glow absolute inset-0" />

        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="relative h-full w-full"
        >
          <defs>
            <linearGradient id={`${uid}-floor-fade-v`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="16%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="76%" stopColor="#FFFFFF" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.16" />
            </linearGradient>
            <linearGradient id={`${uid}-floor-fade-x`} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.26" />
              <stop offset="14%" stopColor="#FFFFFF" stopOpacity="0.94" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="86%" stopColor="#FFFFFF" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.26" />
            </linearGradient>
            <mask id={`${uid}-floor-mask`}>
              <rect width="1440" height="260" fill={`url(#${uid}-floor-fade-v)`} />
            </mask>
            <mask id={`${uid}-floor-grid-mask`}>
              <rect width="1440" height="260" fill={`url(#${uid}-floor-fade-x)`} />
            </mask>
            <linearGradient id={`${uid}-ray-hot`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F4FFDF" stopOpacity="0.96" />
              <stop offset="48%" stopColor="#C8F970" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#9ED93F" stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id={`${uid}-flare-h`} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#C8F970" stopOpacity="0" />
              <stop offset="32%" stopColor="#D7FB94" stopOpacity="0.78" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="68%" stopColor="#D7FB94" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#C8F970" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-flare-v`} x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#C8F970" stopOpacity="0" />
              <stop offset="46%" stopColor="#F2FFD8" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#C8F970" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-floor-circuit-r`} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#C8F970" stopOpacity="0.22" />
              <stop offset="42%" stopColor="#E4FFB8" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#C8F970" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id={`${uid}-floor-circuit-l`} x1="100%" y1="50%" x2="0%" y2="50%">
              <stop offset="0%" stopColor="#C8F970" stopOpacity="0.18" />
              <stop offset="52%" stopColor="#C8F970" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#9ED93F" stopOpacity="0.56" />
            </linearGradient>
            <radialGradient id={`${uid}-star-bloom`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FAFFF0" stopOpacity="0.98" />
              <stop offset="28%" stopColor="#C8F970" stopOpacity="0.62" />
              <stop offset="68%" stopColor="#9ED93F" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#9ED93F" stopOpacity="0" />
            </radialGradient>
            <filter id={`${uid}-floor-blur`} x="-25%" y="-40%" width="150%" height="180%">
              <feGaussianBlur stdDeviation="4.5" />
            </filter>
          </defs>

          <g mask={`url(#${uid}-floor-mask)`}>
            {/* Grid dasar terfeather halus ke tepi kiri/kanan */}
            <g mask={`url(#${uid}-floor-grid-mask)`}>
              {/* Garis horizontal surut eksponensial */}
              {PERSPECTIVE_HORIZONTALS.map((y, idx) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="1440"
                  y2={y}
                  stroke="#B8F056"
                  strokeOpacity={idx < 3 ? 0.36 : 0.22}
                  strokeWidth={idx === 2 ? 1.3 : 0.95}
                />
              ))}

              {/* Sinar diagonal perspektif sejati memancar dari titik hilang */}
              {PERSPECTIVE_RAYS.map((ray) => (
                <line
                  key={ray.id}
                  x1={ray.x1}
                  y1={ray.y1}
                  x2={ray.x2}
                  y2={ray.y2}
                  stroke={ray.featured ? `url(#${uid}-ray-hot)` : "#A8E644"}
                  strokeOpacity={ray.featured ? 0.92 : 0.28}
                  strokeWidth={ray.featured ? 1.55 : 0.95}
                />
              ))}
            </g>

            {/* Jejak sirkuit lantai neon bertingkat kiri-bawah */}
            <path
              d="M 0 186 H 138 L 194 142 H 294"
              fill="none"
              stroke="#C8F970"
              strokeWidth="5"
              opacity="0.38"
              filter={`url(#${uid}-floor-blur)`}
            />
            <path
              d="M 0 186 H 138 L 194 142 H 294"
              fill="none"
              stroke={`url(#${uid}-floor-circuit-l)`}
              strokeWidth="1.5"
            />
            <path
              d="M 0 118 H 96 L 136 86 H 236"
              fill="none"
              stroke="#B2EC54"
              strokeOpacity="0.52"
              strokeWidth="1.15"
            />

            {/* Jejak sirkuit lantai neon bertingkat kanan-bawah (sesuai referensi) */}
            <path
              d="M 1018 116 H 1146 L 1236 196 H 1440"
              fill="none"
              stroke="#C8F970"
              strokeWidth="6.5"
              opacity="0.54"
              filter={`url(#${uid}-floor-blur)`}
            />
            <path
              d="M 1018 116 H 1146 L 1236 196 H 1440"
              fill="none"
              stroke={`url(#${uid}-floor-circuit-r)`}
              strokeWidth="1.8"
            />
            <path
              d="M 962 76 H 1120 L 1182 126 H 1440"
              fill="none"
              stroke="#C8F970"
              strokeOpacity="0.46"
              strokeWidth="1.15"
            />

            {/* Pendaran bintang silang terang tepat di bawah pusat trust bar */}
            <ellipse
              cx="720"
              cy="70"
              rx="118"
              ry="34"
              fill={`url(#${uid}-star-bloom)`}
            />
            <line
              x1="528"
              y1="70"
              x2="912"
              y2="70"
              stroke={`url(#${uid}-flare-h)`}
              strokeWidth="2.4"
            />
            <line
              x1="720"
              y1="30"
              x2="720"
              y2="128"
              stroke={`url(#${uid}-flare-v)`}
              strokeWidth="2.1"
            />
            <circle cx="720" cy="70" r="3.6" fill="#FAFFF0" opacity="0.98" />

            {/* Titik pantul neon kiri & kanan tepat di bawah sudut trust bar */}
            <ellipse
              cx="206"
              cy="68"
              rx="92"
              ry="24"
              fill={`url(#${uid}-star-bloom)`}
              opacity="0.82"
            />
            <ellipse
              cx="1234"
              cy="68"
              rx="92"
              ry="24"
              fill={`url(#${uid}-star-bloom)`}
              opacity="0.82"
            />
          </g>
        </svg>
      </div>

      {/* Konten Utama Footer */}
      <div className="nx-scroll-section-enter-only relative z-10 mx-auto max-w-7xl px-4 pt-12 pb-7 sm:px-6 sm:pt-16 sm:pb-8 lg:px-8 lg:pt-20 lg:pb-8">
        {/* ====================================================================
            BINGKAI NEON UTAMA ATAS
            ==================================================================== */}
        <div
          data-nx-reveal="card"
          className="nx-footer-main-frame px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-10"
        >
          {/* Hotspot laser spekular tepi bingkai (tajam putih-lime sesuai referensi) */}
          <span
            aria-hidden="true"
            className="nx-footer-decor pointer-events-none absolute -left-px top-[16%] h-[36%] w-[2px] rounded-full bg-gradient-to-b from-transparent via-[#F7FFE5] to-transparent shadow-[0_0_14px_3px_rgba(200,249,112,0.82)]"
          />
          <span
            aria-hidden="true"
            className="nx-footer-decor pointer-events-none absolute -left-1.5 top-[22%] hidden h-[24%] w-3 rounded-full bg-[#C8F970]/40 blur-sm sm:block"
          />
          <span
            aria-hidden="true"
            className="nx-footer-decor pointer-events-none absolute -top-px left-[6%] h-[2px] w-24 rounded-full bg-gradient-to-r from-transparent via-[#E6FFB8] to-transparent opacity-90 shadow-[0_0_10px_2px_rgba(200,249,112,0.62)] sm:w-32"
          />
          <span
            aria-hidden="true"
            className="nx-footer-decor pointer-events-none absolute -top-px left-1/2 h-[2px] w-32 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-[#F7FFE5] to-transparent shadow-[0_0_14px_3px_rgba(200,249,112,0.88)] sm:w-44"
          />
          <span
            aria-hidden="true"
            className="nx-footer-decor pointer-events-none absolute -top-px right-5 h-[2px] w-28 rounded-full bg-gradient-to-r from-transparent via-[#F7FFE5] to-[#C8F970] shadow-[0_0_14px_3px_rgba(200,249,112,0.9)] sm:w-40"
          />

          {/* Braket sirkuit ganda tepi kiri (halus) */}
          <span
            aria-hidden="true"
            className="nx-footer-decor pointer-events-none absolute -left-2.5 top-8 bottom-8 hidden w-px bg-gradient-to-b from-transparent via-[#C8F970]/30 to-transparent lg:block"
          />

          {/* Braket sirkuit neon ganda chamfer 45° sudut kanan-bawah */}
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 340 156"
            fill="none"
            className="nx-footer-decor pointer-events-none absolute -right-[11px] -bottom-[11px] hidden h-[156px] w-[340px] sm:block"
          >
            <defs>
              <linearGradient id={`${uid}-br-bracket`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C8F970" stopOpacity="0.18" />
                <stop offset="30%" stopColor="#C8F970" stopOpacity="0.72" />
                <stop offset="76%" stopColor="#F2FFD8" stopOpacity="1" />
                <stop offset="100%" stopColor="#C8F970" stopOpacity="0.22" />
              </linearGradient>
              <filter id={`${uid}-br-glow`} x="-15%" y="-20%" width="130%" height="140%">
                <feGaussianBlur stdDeviation="4" />
              </filter>
            </defs>
            <path
              d="M 18 134 H 66 L 82 146 H 308 Q 330 146 330 124 V 18"
              stroke="#C8F970"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.38"
              filter={`url(#${uid}-br-glow)`}
            />
            <path
              d="M 18 134 H 66 L 82 146 H 308 Q 330 146 330 124 V 18"
              stroke={`url(#${uid}-br-bracket)`}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 gap-9 lg:grid-cols-12 lg:gap-8">
            {/* Kolom Brand Kiri (lg:col-span-4) */}
            <div className="lg:col-span-4">
              <Link
                href="/"
                aria-label="Beranda NexaPip"
                className="group inline-flex items-center gap-3.5 rounded-xl focus-visible:outline-offset-4"
              >
                <BrandMark
                  size={44}
                  variant="mark"
                  className="nx-footer-neon-icon text-[#F4F6F4] transition-transform duration-200 group-hover:scale-[1.03]"
                />
                <span className="flex flex-col leading-none">
                  <span className="inline-flex items-baseline text-2xl font-extrabold tracking-[-0.03em] text-[#F4F6F4] sm:text-[26px]">
                    <span>{BRAND_CONFIG.name}</span>
                    <span
                      aria-hidden="true"
                      className="text-[#C8F970] drop-shadow-[0_0_8px_rgba(200,249,112,0.8)]"
                    >
                      .
                    </span>
                  </span>
                  <span className="mt-1.5 text-xs font-medium tracking-[0.01em] text-[#C8CFC7]">
                    Build. Trade. Grow.
                  </span>
                </span>
              </Link>

              <p
                data-nx-reveal="text"
                className="mt-5 max-w-[330px] text-[13px] leading-[1.62] text-[#C3C8C2]"
              >
                Marketplace Expert Advisor (EA) MetaTrader 5 (.ex5) pertama di Indonesia.
                Solusi sekali beli permanen untuk trader dan developer EA profesional.
              </p>

              {/* Baris Utilitas: 5 Ikon Sosial Neon + Pemisah Vertikal + Lencana 100% Aman */}
              <div className="mt-5 flex flex-wrap items-center gap-1.5">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="nx-footer-social-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#C8F970]"
                  >
                    <SocialIcon id={social.id} />
                  </a>
                ))}

                <span
                  aria-hidden="true"
                  className="mx-0.5 hidden h-6 w-px bg-white/30 xl:block"
                />

                <span className="nx-footer-safe-badge inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#F4F6F4]">
                  <ShieldCheck
                    className="nx-footer-neon-icon h-4 w-4 shrink-0 text-[#C8F970]"
                    aria-hidden="true"
                  />
                  <span>100% Aman</span>
                </span>
              </div>
            </div>

            {/* 4 Kolom Navigasi (lg:col-span-8) */}
            <nav
              aria-label="Tautan footer"
              className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 lg:col-span-8 lg:gap-x-0"
            >
              {FOOTER_COLUMNS.map((column, colIdx) => (
                <div
                  key={column.title}
                  data-nx-reveal="up"
                  style={{ "--nx-delay": `${colIdx * 65}ms` } as CSSProperties}
                  className="min-w-0 lg:border-l lg:border-white/[0.08] lg:pl-5 lg:pr-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-[3px] bg-[#C8F970] shadow-[0_0_8px_rgba(200,249,112,0.65)]"
                    />
                    <h2 className="text-sm font-bold tracking-[-0.01em] text-[#F4F6F4]">
                      {column.title}
                    </h2>
                  </div>

                  <ul className="mt-4 space-y-1.5">
                    {column.links.map((item) => {
                      const linkClass =
                        "group inline-flex min-h-[28px] items-center gap-2 text-[13px] text-[#D0D6CF] transition-colors hover:text-[#F4F6F4] xl:whitespace-nowrap";
                      return (
                        <li key={item.label}>
                          {item.external ? (
                            <a href={item.href} className={linkClass}>
                              <ChevronRight
                                className="h-3.5 w-3.5 shrink-0 text-[#9CA69B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#C8F970]"
                                aria-hidden="true"
                              />
                              <span>{item.label}</span>
                            </a>
                          ) : (
                            <Link href={item.href} className={linkClass}>
                              <ChevronRight
                                className="h-3.5 w-3.5 shrink-0 text-[#9CA69B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#C8F970]"
                                aria-hidden="true"
                              />
                              <span>{item.label}</span>
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </div>

        {/* ====================================================================
            BILAH KEPERCAYAAN NEON BAWAH (4 KOLOM)
            ==================================================================== */}
        <div
          data-nx-reveal="card"
          style={{ "--nx-delay": "120ms" } as CSSProperties}
          className="nx-footer-trust-bar mt-5"
        >
          {/* Rel laser neon di sisi bawah & sudut bawah yang memantul ke lantai 3D */}
          <span
            aria-hidden="true"
            className="nx-footer-decor pointer-events-none absolute inset-x-4 -bottom-px h-[2px] rounded-full bg-gradient-to-r from-[#E6FFB8] via-[#C8F970] to-[#E6FFB8] opacity-90 shadow-[0_0_20px_3px_rgba(200,249,112,0.7)]"
          />
          <span
            aria-hidden="true"
            className="nx-footer-decor pointer-events-none absolute -bottom-px left-1/2 h-[2px] w-44 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-[#F7FFE5] to-transparent shadow-[0_0_22px_5px_rgba(200,249,112,0.92)]"
          />

          <div className="relative z-10 grid grid-cols-1 divide-y divide-white/[0.08] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-white/[0.08]">
            {/* 1. Secure Platform */}
            <div className="flex items-center gap-3.5 px-5 py-4 sm:border-b sm:border-white/[0.08] sm:px-6 sm:py-5 lg:justify-center lg:border-b-0 lg:px-5">
              <ShieldCheck
                className="nx-footer-neon-icon h-9 w-9 shrink-0 stroke-[1.7] text-[#C8F970]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[15px] font-bold leading-snug tracking-[-0.01em] text-[#F4F6F4]">
                  Secure Platform
                </p>
                <p className="mt-0.5 text-xs leading-snug text-[#AEB6AD]">
                  Proteksi SHA-256 • MAYAR IDR
                </p>
              </div>
            </div>

            {/* 2. Fast Access */}
            <div className="flex items-center gap-3.5 px-5 py-4 sm:border-b sm:border-l sm:border-white/[0.08] sm:px-6 sm:py-5 lg:justify-center lg:border-b-0 lg:px-5">
              <Zap
                className="nx-footer-neon-icon h-9 w-9 shrink-0 stroke-[1.7] text-[#C8F970]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[15px] font-bold leading-snug tracking-[-0.01em] text-[#F4F6F4]">
                  Fast Access
                </p>
                <p className="mt-0.5 text-xs leading-snug text-[#AEB6AD]">
                  Unduh .EX5 &amp; Preset .SET
                </p>
              </div>
            </div>

            {/* 3. MetaTrader 5 */}
            <div className="flex items-center gap-3.5 px-5 py-4 sm:px-6 sm:py-5 lg:justify-center lg:px-5">
              <MetaTrader5Emblem uid={uid} />
              <div className="min-w-0">
                <p className="text-[15px] font-bold leading-snug tracking-[-0.01em] text-[#F4F6F4]">
                  MetaTrader <span className="text-[#F59E0B]">5</span>
                </p>
                <p className="mt-0.5 text-xs leading-snug text-[#AEB6AD]">
                  Fully Compatible
                </p>
              </div>
            </div>

            {/* 4. Trusted Marketplace */}
            <div className="flex items-center gap-3.5 px-5 py-4 sm:border-l sm:border-white/[0.08] sm:px-6 sm:py-5 lg:justify-center lg:px-5">
              <Handshake
                className="nx-footer-neon-icon h-9 w-9 shrink-0 stroke-[1.7] text-[#C8F970]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[15px] font-bold leading-snug tracking-[-0.01em] text-[#F4F6F4]">
                  Trusted Marketplace
                </p>
                <p className="mt-0.5 text-xs leading-snug text-[#AEB6AD]">
                  Untuk Komunitas Trading
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Baris Legal Ringkas Bawah — memberi ruang lantai grid perspektif 3D bernapas di bawah trust bar */}
        <div
          data-nx-reveal="text"
          style={{ "--nx-delay": "180ms" } as CSSProperties}
          className="mt-12 flex flex-col items-start justify-between gap-2 text-xs text-[#AEB6AD] drop-shadow-[0_1px_6px_rgba(3,5,3,0.95)] sm:mt-20 sm:flex-row sm:items-center lg:mt-28"
        >
          <p>
            © {year} {BRAND_CONFIG.name}. Marketplace Expert Advisor MT5 • MAYAR IDR •{" "}
            <a
              href={`mailto:${BRAND_CONFIG.supportEmail}`}
              className="font-mono text-[#D0D6CF] underline-offset-4 transition-colors hover:text-[#C8F970] hover:underline"
            >
              {BRAND_CONFIG.supportEmail}
            </a>
          </p>
          <p className="font-mono text-[11px] text-[#AEB6AD]">
            MetaTrader 5 &amp; MQL5 adalah merek dagang MetaQuotes Ltd.
          </p>
        </div>
      </div>
    </footer>
  );
}
