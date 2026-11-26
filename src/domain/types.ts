export type UserRole = "BUYER" | "ADMIN";

export type StrategyCategory =
  | "GOLD_XAUUSD"
  | "SCALPER"
  | "TREND"
  | "PROP_FIRM"
  | "GRID_HEDGING"
  | "NEWS_FILTER"
  | "UTILITY";

export type OrderStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface EquityPoint {
  date: string;
  balance: number;
  equity: number;
  drawdownPct: number;
}

export interface EaParameter {
  group: string;
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export interface EaScreenshotSpec {
  id: string;
  title: string;
  caption: string;
  symbol: string;
  timeframe: string;
  variant: "equity" | "chart" | "prop-guard";
  highlights: { label: string; value: string }[];
}
