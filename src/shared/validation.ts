import { z } from "zod";
import { normalizeCheckoutUrl } from "@/domain/checkoutUrl";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
  email: z.string().trim().toLowerCase().email("Masukkan alamat email yang valid."),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(128, "Kata sandi terlalu panjang."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Masukkan alamat email yang valid."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const checkoutSchema = z.object({
  productSlug: z.string().min(2, "Produk Expert Advisor wajib dipilih."),
  paymentProvider: z.enum(["mayar", "midtrans", "stripe"]).default("mayar"),
  paymentMethod: z
    .enum(["mayar_checkout", "ewallet", "virtual_account", "card", "crypto_usdt"])
    .default("mayar_checkout"),
});

export const adminOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(3, "Judul ulasan minimal 3 karakter.").max(120),
  body: z.string().trim().min(10, "Isi ulasan minimal 10 karakter.").max(1500),
  mt5Broker: z.string().trim().max(80).optional(),
});

export const reviewReplySchema = z.object({
  reply: z
    .string()
    .trim()
    .min(3, "Balasan developer minimal 3 karakter.")
    .max(1500, "Balasan developer maksimal 1.500 karakter."),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(3, "Nama EA minimal 3 karakter.").max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
  tagline: z.string().trim().min(10, "Tagline minimal 10 karakter.").max(180),
  description: z.string().trim().min(20, "Deskripsi strategi minimal 20 karakter.").max(4000),
  category: z.enum([
    "GOLD_XAUUSD",
    "SCALPER",
    "TREND",
    "PROP_FIRM",
    "GRID_HEDGING",
    "NEWS_FILTER",
    "UTILITY",
  ]),
  emblemCode: z.string().trim().min(2).max(4).transform((s) => s.toUpperCase()),
  emblemAccent: z.enum(["emerald", "gold", "cyan", "slate"]).default("emerald"),
  priceIdr: z.coerce.number().int().min(50_000, "Harga minimal Rp 50.000.").max(250_000_000),
  minDepositIdr: z.coerce.number().int().min(100_000).max(500_000_000).default(5_000_000),
  mt5MinBuild: z.coerce.number().int().min(3000).max(9999).default(4260),
  recommendedBrokerType: z.string().trim().min(2).max(120).default("Raw ECN / Spread Rendah"),
  checkoutUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .refine(
      (val) => !val || normalizeCheckoutUrl(val) !== null,
      "Link checkout harus berupa URL HTTPS yang valid (mis. https://nexapip.myr.id/catalog/...)."
    ),
  symbols: z.string().trim().min(2),
  timeframes: z.string().trim().min(2),
  version: z.string().trim().min(1).max(24).default("1.0.0"),
  changelog: z.string().trim().min(3).max(2000).default("Rilis perdana MetaTrader 5 (.ex5)."),
  presetContent: z.string().trim().max(20_000).optional(),
  netProfitPct: z.coerce.number().min(0).max(100_000).default(165),
  maxDrawdownPct: z.coerce.number().min(0.1).max(99).default(6.5),
  profitFactor: z.coerce.number().min(0.1).max(50).default(2.25),
  winRatePct: z.coerce.number().min(1).max(99.9).default(68.0),
  sharpeRatio: z.coerce.number().min(0).max(20).default(2.6),
  recoveryFactor: z.coerce.number().min(0).max(100).default(6.2),
  totalTrades: z.coerce.number().int().min(1).max(500_000).default(850),
  backtestPeriod: z.string().trim().min(4).max(60).default("2021.01 - 2026.06"),
  isFeatured: z.boolean().default(false),
});

export const adminReleaseSchema = z.object({
  version: z.string().trim().min(1, "Nomor versi wajib diisi.").max(24),
  mt5MinBuild: z.coerce.number().int().min(3000).max(9999).default(4260),
  changelog: z.string().trim().min(3, "Catatan rilis minimal 3 karakter.").max(2000),
  presetContent: z.string().trim().max(20_000).optional(),
});
