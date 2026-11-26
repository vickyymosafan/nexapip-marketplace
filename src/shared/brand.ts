import type { StrategyCategory } from "@/domain/types";

export const BRAND_CONFIG = {
  name: "NexaPip",
  shortName: "NexaPip",
  tagline: "Marketplace Expert Advisor MetaTrader 5 (.ex5) — Sekali Beli, Milik Selamanya",
  platformScope: "Khusus MetaTrader 5 (.ex5)",
  minMt5Build: 4260,
  supportEmail: "halo@nexapip.id",
  sessionCookieName: "nexapip_session",
  currency: "IDR",
  logoMarkPath: "/brand/nexapip-mark.svg",
  logoLockupPath: "/brand/nexapip-logo.svg",
} as const;

export const STRATEGY_CATEGORIES: {
  id: StrategyCategory | "ALL";
  label: string;
  shortLabel: string;
}[] = [
  { id: "ALL", label: "Semua EA MT5", shortLabel: "Semua" },
  { id: "GOLD_XAUUSD", label: "Emas / XAUUSD", shortLabel: "XAUUSD" },
  { id: "PROP_FIRM", label: "Siap Prop-Firm", shortLabel: "Prop-Firm" },
  { id: "SCALPER", label: "Scalper ECN", shortLabel: "Scalper" },
  { id: "TREND", label: "Pengikut Tren", shortLabel: "Tren" },
  { id: "GRID_HEDGING", label: "Grid & Hedging", shortLabel: "Grid" },
  { id: "NEWS_FILTER", label: "Filter Berita & Sesi", shortLabel: "Berita" },
  { id: "UTILITY", label: "Utilitas Risiko", shortLabel: "Utilitas" },
];

export const CATEGORY_LABELS: Record<StrategyCategory, string> = {
  GOLD_XAUUSD: "Emas / XAUUSD",
  PROP_FIRM: "Siap Prop-Firm",
  SCALPER: "Scalper ECN",
  TREND: "Pengikut Tren",
  GRID_HEDGING: "Grid & Hedging",
  NEWS_FILTER: "Filter Berita & Sesi",
  UTILITY: "Utilitas Risiko",
};
