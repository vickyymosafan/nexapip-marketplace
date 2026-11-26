import "dotenv/config";
import prisma from "../src/infrastructure/db/prisma";
import type { Prisma } from "../src/generated/prisma/client";
import { hashPassword } from "../src/infrastructure/auth/password";
import { buildSampleEx5Artifact, inspectEx5Binary } from "../src/domain/ex5";
import { saveDeterministicSeedEx5Binary } from "../src/infrastructure/storage/ex5Storage";
import type { EquityPoint, StrategyCategory } from "../src/domain/types";

function buildCurve(
  startBalance: number,
  netProfitPct: number,
  maxDdPct: number,
  seedOffset: number
): EquityPoint[] {
  const months = [
    "2024-01",
    "2024-03",
    "2024-05",
    "2024-07",
    "2024-09",
    "2024-11",
    "2025-01",
    "2025-03",
    "2025-05",
    "2025-07",
    "2025-09",
    "2025-11",
    "2026-01",
    "2026-03",
    "2026-05",
  ];
  const targetEnd = startBalance * (1 + netProfitPct / 100);
  const points: EquityPoint[] = [];

  for (let i = 0; i < months.length; i++) {
    const progress = i / (months.length - 1);
    const wave =
      Math.sin((i + seedOffset) * 1.15) * (maxDdPct * 0.35) +
      Math.cos((i + seedOffset) * 0.7) * (maxDdPct * 0.2);
    const eased = Math.pow(progress, 0.92);
    const balance = Math.round(
      startBalance + (targetEnd - startBalance) * eased + startBalance * (wave / 100)
    );
    const ddLocal =
      i === 0
        ? 0
        : Number(
            Math.max(
              0.4,
              Math.min(maxDdPct, Math.abs(Math.sin((i + seedOffset) * 1.45)) * maxDdPct)
            ).toFixed(2)
          );
    const equity = Math.round(balance * (1 - ddLocal / 100));
    points.push({
      date: months[i],
      balance: i === 0 ? startBalance : Math.max(startBalance * 0.95, balance),
      equity: i === 0 ? startBalance : Math.max(startBalance * 0.92, equity),
      drawdownPct: ddLocal,
    });
  }

  return points;
}

interface SeedProductSpec {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: StrategyCategory;
  emblemCode: string;
  emblemAccent: string;
  priceIdr: number;
  minDepositIdr: number;
  mt5MinBuild: number;
  recommendedBrokerType: string;
  symbols: string[];
  timeframes: string[];
  features: string[];
  isFeatured: boolean;
  netProfitPct: number;
  maxDrawdownPct: number;
  profitFactor: number;
  winRatePct: number;
  sharpeRatio: number;
  recoveryFactor: number;
  totalTrades: number;
  backtestPeriod: string;
  version: string;
  changelog: string;
  magicNumber: number;
  seedOffset: number;
}

const MODELING_QUALITY_ID = "99,9% Tick Riil";

const SEED_PRODUCTS: SeedProductSpec[] = [
  {
    slug: "aurum-pulse-xauusd",
    name: "Aurum Pulse XAUUSD",
    tagline:
      "Mesin breakout sesi London-New York untuk emas (XAUUSD) dengan pengaman spread dan hard Stop Loss wajib.",
    description:
      "Aurum Pulse XAUUSD dirancang khusus untuk pasar emas MetaTrader 5. Algoritma ini memindai kompresi volatilitas saat transisi sesi London dan New York menggunakan filter ATR dinamis serta konfirmasi arah timeframe H1. Setiap transaksi langsung terlindungi Stop Loss tetap tanpa martingale maupun averaging berisiko.",
    category: "GOLD_XAUUSD",
    emblemCode: "AP5",
    emblemAccent: "gold",
    priceIdr: 4_490_000,
    minDepositIdr: 5_000_000,
    mt5MinBuild: 4260,
    recommendedBrokerType: "Raw ECN / Spread Emas < 25 poin",
    symbols: ["XAUUSD"],
    timeframes: ["M15", "H1"],
    features: [
      "Stop Loss dan Take Profit berbasis ATR otomatis di setiap order (bebas martingale)",
      "Filter pelebaran spread dan jeda otomatis menjelang rilis berita makro USD",
      "Trailing Stop Loss bertingkat mengunci keuntungan saat tren emas berlanjut",
      "Tersedia preset resmi .set siap muat untuk akun standar maupun ECN MT5",
    ],
    isFeatured: true,
    netProfitPct: 312.4,
    maxDrawdownPct: 7.8,
    profitFactor: 2.46,
    winRatePct: 68.4,
    sharpeRatio: 3.12,
    recoveryFactor: 8.65,
    totalTrades: 1428,
    backtestPeriod: "2021.01 - 2026.06",
    version: "2.4.0",
    changelog:
      "v2.4.0: Optimasi filter volatilitas pembukaan New York dan pembaruan preset XAUUSD untuk MT5 Build 4260+.",
    magicNumber: 551001,
    seedOffset: 1,
  },
  {
    slug: "vanguard-propguard-mt5",
    name: "Vanguard PropGuard MT5",
    tagline:
      "Expert Advisor rendah drawdown (< 4,5%) yang dibangun sesuai batas rugi harian tantangan akun Prop-Firm.",
    description:
      "Vanguard PropGuard MT5 memprioritaskan ketahanan modal di atas agresivitas lot. Menggabungkan filter struktur pasar H1 dengan entri koreksi M15 pada EURUSD, GBPUSD, dan XAUUSD, EA ini menanamkan pemutus arus ekuitas harian ketat serta penutupan posisi otomatis sebelum akhir pekan.",
    category: "PROP_FIRM",
    emblemCode: "VP5",
    emblemAccent: "emerald",
    priceIdr: 5_990_000,
    minDepositIdr: 10_000_000,
    mt5MinBuild: 4260,
    recommendedBrokerType: "Server MT5 Prop-Firm / Raw ECN",
    symbols: ["EURUSD", "GBPUSD", "XAUUSD"],
    timeframes: ["M15", "H1"],
    features: [
      "Pengunci Ekuitas Harian Ketat (default 3,0%) + Pemutus Arus Floating Drawdown",
      "Jeda otomatis sebelum rilis berita utama NFP, FOMC, dan CPI",
      "Penutupan posisi otomatis menjelang penutupan pasar hari Jumat",
      "Dilengkapi preset resmi .set untuk profil evaluasi Prop-Firm konservatif",
    ],
    isFeatured: true,
    netProfitPct: 148.6,
    maxDrawdownPct: 4.2,
    profitFactor: 2.68,
    winRatePct: 71.2,
    sharpeRatio: 3.64,
    recoveryFactor: 11.4,
    totalTrades: 964,
    backtestPeriod: "2021.01 - 2026.06",
    version: "3.1.2",
    changelog:
      "v3.1.2: Penambahan deteksi otomatis selisih jam server broker serta penyempurnaan modul penutupan hari Jumat.",
    magicNumber: 551002,
    seedOffset: 2,
  },
  {
    slug: "velocity-eurusd-scalper",
    name: "Velocity EURUSD Scalper",
    tagline:
      "Scalper mean-reversion mikrostruktur M5 presisi tinggi khusus kuotasi Raw ECN spread tipis.",
    description:
      "Velocity EURUSD Scalper menangkap ketimpangan likuiditas jangka pendek saat transisi volatilitas rendah pada EURUSD dan USDCHF. Mengandalkan penyaring kecepatan tick dan telemetri spread real-time, robot ini menghindari kondisi spread melebar dan menutup posisi cepat dengan rasio risiko terukur.",
    category: "SCALPER",
    emblemCode: "VS5",
    emblemAccent: "cyan",
    priceIdr: 3_490_000,
    minDepositIdr: 3_000_000,
    mt5MinBuild: 4260,
    recommendedBrokerType: "Raw ECN (< 5 poin EURUSD, VPS < 15ms)",
    symbols: ["EURUSD", "USDCHF"],
    timeframes: ["M5"],
    features: [
      "Filter spread & slippage berbasis tick menolak eksekusi harga broker yang buruk",
      "Rata-rata durasi tahan posisi di bawah 38 menit tanpa biaya swap menginap",
      "Pengatur jendela sesi Asia–Eropa yang mudah disesuaikan lewat parameter input",
      "Beban CPU sangat ringan sehingga aman berdampingan dengan chart MT5 lainnya",
    ],
    isFeatured: true,
    netProfitPct: 224.8,
    maxDrawdownPct: 6.4,
    profitFactor: 2.18,
    winRatePct: 76.5,
    sharpeRatio: 2.89,
    recoveryFactor: 7.42,
    totalTrades: 3180,
    backtestPeriod: "2021.01 - 2026.06",
    version: "1.9.4",
    changelog:
      "v1.9.4: Memperketat ambang konfirmasi ketimpangan tick dan menyempurnakan jeda rollover harian.",
    magicNumber: 551003,
    seedOffset: 3,
  },
  {
    slug: "macrotrend-multi-pair",
    name: "MacroTrend Multi-Pair",
    tagline:
      "Mesin portofolio momentum multi-mata uang H1/H4 cukup dari satu chart dengan penyeimbang ATR.",
    description:
      "Pasang pada satu chart EURUSD H1 untuk memperdagangkan empat pasangan mata uang utama sekaligus. MacroTrend Multi-Pair memeringkat kekuatan tren memakai kanal Donchian adaptif dan menyesuaikan ukuran lot berbanding terbalik terhadap ATR tiap simbol agar risiko portofolio selalu seimbang.",
    category: "TREND",
    emblemCode: "MT5",
    emblemAccent: "emerald",
    priceIdr: 4_990_000,
    minDepositIdr: 10_000_000,
    mt5MinBuild: 4260,
    recommendedBrokerType: "Akun Standard atau Raw ECN (Disarankan Swap Rendah)",
    symbols: ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD"],
    timeframes: ["H1", "H4"],
    features: [
      "Eksekusi multi-simbol asli MT5 cukup dari satu chart aktif",
      "Paritas volatilitas inverse-ATR menjaga keseimbangan bobot risiko semua pair",
      "Pelindung korelasi bawaan membatasi eksposur bersih terhadap USD",
      "Kompatibel penuh dengan mode Hedging maupun Netting pada MetaTrader 5 64-bit",
    ],
    isFeatured: true,
    netProfitPct: 286.1,
    maxDrawdownPct: 9.3,
    profitFactor: 2.29,
    winRatePct: 54.8,
    sharpeRatio: 2.74,
    recoveryFactor: 6.95,
    totalTrades: 1120,
    backtestPeriod: "2020.01 - 2026.06",
    version: "2.2.1",
    changelog:
      "v2.2.1: Menambahkan parameter batas korelasi USD dan menyempurnakan penskalaan volatilitas pasangan JPY.",
    magicNumber: 551004,
    seedOffset: 4,
  },
  {
    slug: "tokyo-range-breaker",
    name: "Tokyo Range Breaker",
    tagline:
      "EA breakout kompresi sesi Asia yang membidik ekspansi likuiditas pembukaan Frankfurt & London.",
    description:
      "Tokyo Range Breaker memetakan kotak konsolidasi sesi Asia secara presisi dan mengeksekusi breakout tersaring volatilitas menjelang pembukaan pasar Eropa. Dirancang untuk GBPJPY, EURJPY, dan XAUUSD dengan konfirmasi retest untuk menghindari false breakout.",
    category: "NEWS_FILTER",
    emblemCode: "TR5",
    emblemAccent: "gold",
    priceIdr: 2_790_000,
    minDepositIdr: 5_000_000,
    mt5MinBuild: 4260,
    recommendedBrokerType: "Raw ECN / STP dengan Eksekusi Cepat Sesi London",
    symbols: ["GBPJPY", "EURJPY", "XAUUSD"],
    timeframes: ["M15"],
    features: [
      "Penyelarasan otomatis zona waktu GMT & Daylight Saving Time (DST)",
      "Menyaring rentang sesi Asia yang terlalu lebar agar tidak mengejar harga jenuh",
      "Pengunci profit parsial pada 1,2R disertai geser Stop Loss ke titik impas",
      "Visualisasi kotak rentang sesi yang bersih dan ringan langsung di chart MT5",
    ],
    isFeatured: false,
    netProfitPct: 176.3,
    maxDrawdownPct: 8.1,
    profitFactor: 2.05,
    winRatePct: 63.1,
    sharpeRatio: 2.45,
    recoveryFactor: 5.8,
    totalTrades: 1094,
    backtestPeriod: "2021.01 - 2026.06",
    version: "1.6.0",
    changelog:
      "v1.6.0: Menambahkan tabel kalender DST AS/Eropa otomatis hingga 2029 dan mempertajam filter GBPJPY.",
    magicNumber: 551005,
    seedOffset: 5,
  },
  {
    slug: "stratos-volatility-breakout",
    name: "Stratos Volatility Breakout",
    tagline:
      "Mesin momentum pembukaan bursa New York untuk US30 & NAS100 dengan trailing Stop Loss berbasis struktur.",
    description:
      "Stratos Volatility Breakout berfokus pada ekspansi indeks saham AS selama 120 menit pertama pembukaan pasar tunai New York. Robot ini mendeteksi lonjakan volume institusional pada US30 dan NAS100, lalu masuk saat koreksi harga dengan normalisasi ukuran kontrak lintas broker.",
    category: "TREND",
    emblemCode: "SV5",
    emblemAccent: "cyan",
    priceIdr: 3_990_000,
    minDepositIdr: 10_000_000,
    mt5MinBuild: 4260,
    recommendedBrokerType: "Broker Indeks Raw ECN (US30 / NAS100 / USTEC)",
    symbols: ["NAS100", "US30"],
    timeframes: ["M5", "M15"],
    features: [
      "Normalisasi otomatis perbedaan ukuran kontrak indeks antar broker MT5",
      "Hanya bertransaksi pada jendela likuiditas pembukaan pasar tunai New York",
      "Trailing Stop Loss berbasis struktur swing mengunci keuntungan saat hari tren kuat",
      "Batas maksimal 2 posisi per hari mencegah overtrading saat pasar datar",
    ],
    isFeatured: false,
    netProfitPct: 264.0,
    maxDrawdownPct: 10.4,
    profitFactor: 2.14,
    winRatePct: 59.2,
    sharpeRatio: 2.51,
    recoveryFactor: 6.18,
    totalTrades: 842,
    backtestPeriod: "2021.06 - 2026.06",
    version: "2.0.3",
    changelog:
      "v2.0.3: Menambahkan pemetaan otomatis alias simbol untuk kuotasi USTEC / DJ30 / US30.cash.",
    magicNumber: 551006,
    seedOffset: 6,
  },
  {
    slug: "sentinel-drawdown-manager",
    name: "Sentinel Drawdown Manager",
    tagline:
      "Utilitas penjaga risiko MT5, tangga penutupan profit parsial 3 tahap, dan pemutus arus ekuitas.",
    description:
      "Sentinel Drawdown Manager mendampingi transaksi manual maupun EA lain di terminal MT5 Anda. Utilitas ini memantau floating equity secara real-time, menegakkan batas rugi harian dan mingguan, mengamankan profit parsial bertahap, serta menonaktifkan AutoTrading seketika saat batas drawdown terlampaui.",
    category: "UTILITY",
    emblemCode: "SD5",
    emblemAccent: "slate",
    priceIdr: 1_490_000,
    minDepositIdr: 1_500_000,
    mt5MinBuild: 4260,
    recommendedBrokerType: "Semua Broker MetaTrader 5 (Hedging maupun Netting)",
    symbols: ["ALL_SYMBOLS"],
    timeframes: ["M1", "M5", "H1"],
    features: [
      "Melindungi transaksi manual maupun portofolio multi-EA berdasarkan Magic Number",
      "Tangga Take Profit parsial 3 tahap disertai geser Stop Loss ke titik impas otomatis",
      "Pemutus darurat ekuitas instan menutup seluruh posisi terbuka & pending order",
      "Panel HUD gelap ringan langsung di chart MT5 tanpa memperlambat eksekusi",
    ],
    isFeatured: false,
    netProfitPct: 42.0,
    maxDrawdownPct: 2.9,
    profitFactor: 3.15,
    winRatePct: 81.0,
    sharpeRatio: 3.9,
    recoveryFactor: 9.8,
    totalTrades: 512,
    backtestPeriod: "2022.01 - 2026.06",
    version: "4.0.1",
    changelog:
      "v4.0.1: Kompatibilitas penuh mode akun Netting serta pembaruan tampilan HUD panel risiko.",
    magicNumber: 551007,
    seedOffset: 7,
  },
  {
    slug: "atlas-institutional-grid",
    name: "Atlas Institutional Grid",
    tagline:
      "Mesin keranjang posisi berbatas volatilitas ATR untuk pasangan silang FX dengan hard Stop Loss ekuitas.",
    description:
      "Atlas Institutional Grid menerapkan jarak keranjang geometris terbatas khusus pada pasangan silang mata uang mean-reverting (AUDCAD, EURCHF, NZDCAD). Berbeda dari martingale tanpa kendali, Atlas menegakkan batas kedalaman maksimal 5 level, pelebaran jarak ATR, dan hard Stop Loss ekuitas akun.",
    category: "GRID_HEDGING",
    emblemCode: "AG5",
    emblemAccent: "gold",
    priceIdr: 3_290_000,
    minDepositIdr: 15_000_000,
    mt5MinBuild: 4260,
    recommendedBrokerType: "Akun MT5 Hedging / Raw ECN Spread Rendah",
    symbols: ["AUDCAD", "EURCHF", "NZDCAD"],
    timeframes: ["M15", "H1"],
    features: [
      "Batas kedalaman keranjang ketat (maksimal 5 level) — bukan martingale tak terbatas",
      "Jarak antar-level berbasis ATR beradaptasi dinamis terhadap perubahan volatilitas",
      "Filter arah swap positif & proteksi wajib hard Stop Loss ekuitas global",
      "Dilengkapi preset .set profil konservatif & seimbang siap pakai",
    ],
    isFeatured: false,
    netProfitPct: 198.5,
    maxDrawdownPct: 11.2,
    profitFactor: 2.33,
    winRatePct: 79.4,
    sharpeRatio: 2.62,
    recoveryFactor: 6.4,
    totalTrades: 2215,
    backtestPeriod: "2021.01 - 2026.06",
    version: "2.1.0",
    changelog:
      "v2.1.0: Menambahkan filter jeda pengumuman suku bunga bank sentral untuk mata uang AUD, CAD, dan CHF.",
    magicNumber: 551008,
    seedOffset: 8,
  },
];

async function main() {
  console.log("Menjalankan proses seed database PostgreSQL NexaPip Marketplace...");

  const adminPasswordHash = await hashPassword("AdminNP!2026");
  const traderPasswordHash = await hashPassword("TraderNP!2026");
  const reviewerPasswordHash = await hashPassword("QuantNP!2026");

  const admin = await prisma.user.upsert({
    where: { email: "admin@nexapip.id" },
    update: { name: "Studio NexaPip (Admin)", role: "ADMIN" },
    create: {
      email: "admin@nexapip.id",
      name: "Studio NexaPip (Admin)",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const trader = await prisma.user.upsert({
    where: { email: "trader@nexapip.id" },
    update: { name: "Budi Santoso", role: "BUYER" },
    create: {
      email: "trader@nexapip.id",
      name: "Budi Santoso",
      passwordHash: traderPasswordHash,
      role: "BUYER",
    },
  });

  const reviewer2 = await prisma.user.upsert({
    where: { email: "quant@nexapip.id" },
    update: { name: "Reza Mahendra", role: "BUYER" },
    create: {
      email: "quant@nexapip.id",
      name: "Reza Mahendra",
      passwordHash: reviewerPasswordHash,
      role: "BUYER",
    },
  });

  const productMap = new Map<string, string>();

  for (const spec of SEED_PRODUCTS) {
    const binBuf = buildSampleEx5Artifact({
      slug: spec.slug,
      name: spec.name,
      version: spec.version,
      mt5MinBuild: spec.mt5MinBuild,
    });

    const filename = `${spec.slug}_v${spec.version}.ex5`;
    const inspection = inspectEx5Binary(filename, binBuf);
    const saved = await saveDeterministicSeedEx5Binary(
      binBuf,
      `seed-${spec.slug}-v${spec.version}.ex5`
    );

    const equityCurve = buildCurve(
      10_000_000,
      spec.netProfitPct,
      spec.maxDrawdownPct,
      spec.seedOffset
    );

    const parameters = [
      {
        group: "Manajemen Risiko",
        name: "InpRiskMode",
        type: "enum",
        defaultValue: "RISK_EQUITY_PERCENT",
        description:
          "Ukuran lot tetap atau penyesuaian persentase ekuitas dinamis berdasarkan jarak Stop Loss.",
      },
      {
        group: "Manajemen Risiko",
        name: "InpRiskPercent",
        type: "double",
        defaultValue: spec.category === "PROP_FIRM" ? "0.50" : "1.00",
        description: "Persentase ekuitas akun yang dipertaruhkan pada setiap posisi.",
      },
      {
        group: "Manajemen Risiko",
        name: "InpMaxDailyLossPct",
        type: "double",
        defaultValue: spec.category === "PROP_FIRM" ? "3.00" : "5.00",
        description: "Ambang batas pemutus arus (kill-switch) floating Drawdown harian.",
      },
      {
        group: "Filter Eksekusi",
        name: "InpMaxSpreadPoints",
        type: "int",
        defaultValue: spec.symbols.includes("XAUUSD") ? "25" : "12",
        description:
          "Melewati pembukaan order baru apabila Spread broker saat ini melampaui batas poin ini.",
      },
      {
        group: "Filter Eksekusi",
        name: "InpNewsFilterMinutes",
        type: "int",
        defaultValue: "30",
        description:
          "Durasi jeda dalam menit sebelum dan sesudah rilis berita makro berdampak tinggi.",
      },
      {
        group: "Identifikasi Order",
        name: "InpMagicNumber",
        type: "int",
        defaultValue: String(spec.magicNumber),
        description:
          "Magic Number unik MT5 untuk memisahkan posisi robot ini pada akun multi-EA.",
      },
    ];

    const screenshots = [
      {
        id: "equity-curve",
        title: "Kurva Ekuitas & Keseimbangan Saldo Historis",
        caption: `${spec.backtestPeriod} • ${MODELING_QUALITY_ID} (${spec.symbols.join(", ")})`,
        symbol: spec.symbols[0],
        timeframe: spec.timeframes[0],
        variant: "equity",
        highlights: [
          { label: "Total Profit Bersih", value: `+${spec.netProfitPct.toFixed(1)}%` },
          { label: "DD Ekuitas Maks", value: `${spec.maxDrawdownPct.toFixed(1)}%` },
          { label: "Profit Factor", value: spec.profitFactor.toFixed(2) },
        ],
      },
      {
        id: "live-panel",
        title: "Panel Telemetri Chart & Pemantau Spread MT5",
        caption:
          "Tampilan eksekusi langsung di chart MetaTrader 5 yang menampilkan batas spread, jarak Stop Loss, dan ruang Drawdown harian.",
        symbol: spec.symbols[0],
        timeframe: spec.timeframes[0],
        variant: "chart",
        highlights: [
          { label: "Win Rate", value: `${spec.winRatePct.toFixed(1)}%` },
          { label: "Sharpe Ratio", value: spec.sharpeRatio.toFixed(2) },
          { label: "MT5 Build Min", value: String(spec.mt5MinBuild) },
        ],
      },
      {
        id: "prop-guard",
        title: "Perisai Drawdown & Ringkasan Statistik Transaksi",
        caption:
          "Distribusi profit-loss bulanan serta stabilitas pemulihan ekuitas pada kondisi volatilitas tinggi.",
        symbol: spec.symbols[0],
        timeframe: spec.timeframes[spec.timeframes.length - 1],
        variant: "prop-guard",
        highlights: [
          { label: "Recovery Factor", value: spec.recoveryFactor.toFixed(2) },
          { label: "Total Transaksi", value: spec.totalTrades.toLocaleString("id-ID") },
          { label: "Kepemilikan", value: "Lifetime" },
        ],
      },
    ];

    const presetContent = `; Preset Resmi NexaPip — ${spec.name} v${spec.version}
; Platform: MetaTrader 5 (.ex5) Build ${spec.mt5MinBuild}+
; Simbol: ${spec.symbols.join(", ")} | Timeframe: ${spec.timeframes.join(", ")}
InpRiskMode=1
InpRiskPercent=${spec.category === "PROP_FIRM" ? "0.50" : "1.00"}
InpMaxDailyLossPct=${spec.category === "PROP_FIRM" ? "3.00" : "5.00"}
InpMaxSpreadPoints=${spec.symbols.includes("XAUUSD") ? "25" : "12"}
InpNewsFilterMinutes=30
InpMagicNumber=${spec.magicNumber}
`;

    const product = await prisma.product.upsert({
      where: { slug: spec.slug },
      update: {
        name: spec.name,
        tagline: spec.tagline,
        description: spec.description,
        category: spec.category,
        emblemCode: spec.emblemCode,
        emblemAccent: spec.emblemAccent,
        priceIdr: spec.priceIdr,
        minDepositIdr: spec.minDepositIdr,
        mt5MinBuild: spec.mt5MinBuild,
        recommendedBrokerType: spec.recommendedBrokerType,
        symbols: spec.symbols,
        timeframes: spec.timeframes,
        features: spec.features,
        isFeatured: spec.isFeatured,
        isPublished: true,
        netProfitPct: spec.netProfitPct,
        maxDrawdownPct: spec.maxDrawdownPct,
        profitFactor: spec.profitFactor,
        winRatePct: spec.winRatePct,
        sharpeRatio: spec.sharpeRatio,
        recoveryFactor: spec.recoveryFactor,
        totalTrades: spec.totalTrades,
        backtestPeriod: spec.backtestPeriod,
        modelingQuality: MODELING_QUALITY_ID,
        equityCurve: equityCurve as unknown as Prisma.InputJsonValue,
        parameters: parameters as unknown as Prisma.InputJsonValue,
        screenshots: screenshots as unknown as Prisma.InputJsonValue,
      },
      create: {
        slug: spec.slug,
        name: spec.name,
        tagline: spec.tagline,
        description: spec.description,
        category: spec.category,
        emblemCode: spec.emblemCode,
        emblemAccent: spec.emblemAccent,
        priceIdr: spec.priceIdr,
        minDepositIdr: spec.minDepositIdr,
        mt5MinBuild: spec.mt5MinBuild,
        recommendedBrokerType: spec.recommendedBrokerType,
        symbols: spec.symbols,
        timeframes: spec.timeframes,
        features: spec.features,
        isFeatured: spec.isFeatured,
        isPublished: true,
        netProfitPct: spec.netProfitPct,
        maxDrawdownPct: spec.maxDrawdownPct,
        profitFactor: spec.profitFactor,
        winRatePct: spec.winRatePct,
        sharpeRatio: spec.sharpeRatio,
        recoveryFactor: spec.recoveryFactor,
        totalTrades: spec.totalTrades,
        backtestPeriod: spec.backtestPeriod,
        modelingQuality: MODELING_QUALITY_ID,
        equityCurve: equityCurve as unknown as Prisma.InputJsonValue,
        parameters: parameters as unknown as Prisma.InputJsonValue,
        screenshots: screenshots as unknown as Prisma.InputJsonValue,
      },
    });

    productMap.set(spec.slug, product.id);

    await prisma.productRelease.upsert({
      where: { storageFilename: saved.storageFilename },
      update: {
        version: spec.version,
        originalFilename: filename,
        fileSizeBytes: saved.fileSizeBytes,
        sha256: inspection.sha256,
        mt5MinBuild: spec.mt5MinBuild,
        changelog: spec.changelog,
        presetContent,
        isLatest: true,
      },
      create: {
        productId: product.id,
        version: spec.version,
        originalFilename: filename,
        storageFilename: saved.storageFilename,
        fileSizeBytes: saved.fileSizeBytes,
        sha256: inspection.sha256,
        mt5MinBuild: spec.mt5MinBuild,
        changelog: spec.changelog,
        presetContent,
        isLatest: true,
      },
    });
  }

  // Seed 2 pembelian lifetime realistis untuk akun trader@nexapip.id
  const aurumId = productMap.get("aurum-pulse-xauusd")!;
  const propGuardId = productMap.get("vanguard-propguard-mt5")!;

  await prisma.order.upsert({
    where: { orderNumber: "NPX-2026-0001" },
    update: {
      userId: trader.id,
      productId: aurumId,
      amountIdr: 4_490_000,
      currency: "IDR",
      paymentProvider: "midtrans-sandbox",
      paymentMethod: "ewallet",
      paymentReference: "NPX-MID-QRIS-9910A1",
      status: "PAID",
      paidAt: new Date("2026-10-15T09:30:00Z"),
    },
    create: {
      orderNumber: "NPX-2026-0001",
      userId: trader.id,
      productId: aurumId,
      amountIdr: 4_490_000,
      currency: "IDR",
      paymentProvider: "midtrans-sandbox",
      paymentMethod: "ewallet",
      paymentReference: "NPX-MID-QRIS-9910A1",
      status: "PAID",
      paidAt: new Date("2026-10-15T09:30:00Z"),
    },
  });

  await prisma.order.upsert({
    where: { orderNumber: "NPX-2026-0002" },
    update: {
      userId: trader.id,
      productId: propGuardId,
      amountIdr: 5_990_000,
      currency: "IDR",
      paymentProvider: "midtrans-sandbox",
      paymentMethod: "virtual_account",
      paymentReference: "NPX-MID-VA-4482B7",
      status: "PAID",
      paidAt: new Date("2026-11-01T14:15:00Z"),
    },
    create: {
      orderNumber: "NPX-2026-0002",
      userId: trader.id,
      productId: propGuardId,
      amountIdr: 5_990_000,
      currency: "IDR",
      paymentProvider: "midtrans-sandbox",
      paymentMethod: "virtual_account",
      paymentReference: "NPX-MID-VA-4482B7",
      status: "PAID",
      paidAt: new Date("2026-11-01T14:15:00Z"),
    },
  });

  // Seed ulasan pembeli terverifikasi NexaPip
  const reviewsToSeed = [
    {
      slug: "aurum-pulse-xauusd",
      userId: trader.id,
      rating: 5,
      title: "Eksekusi XAUUSD paling rapi tanpa beban mental martingale",
      body: "Proses pembelian sekali bayar di NexaPip sangat praktis—berkas .ex5 dan preset .set langsung bisa diunduh dan dipasang di MetaTrader 5 saya. Eksekusi live di VPS sangat stabil dan sesuai batas risiko harian.",
      verifiedPurchase: true,
      mt5Broker: "ICMarkets Raw MT5",
    },
    {
      slug: "aurum-pulse-xauusd",
      userId: reviewer2.id,
      rating: 5,
      title: "Pelindung Spread menyelamatkan akun saat lonjakan rilis CPI",
      body: "Banyak EA emas kewalahan saat rilis berita USD besar. Aurum Pulse otomatis jeda 30 menit sebelumnya dan kembali aktif rapi pada sesi London berikutnya. Sekali beli lifetime terasa sangat sepadan.",
      verifiedPurchase: true,
      mt5Broker: "Pepperstone Razor MT5",
    },
    {
      slug: "vanguard-propguard-mt5",
      userId: trader.id,
      rating: 5,
      title: "Lolos evaluasi 100K Fase 1 & 2 dengan Drawdown di bawah 3,8%",
      body: "Pengunci ekuitas harian ketat benar-benar menjaga akun tetap aman di dalam batas aturan Prop-Firm meskipun pasar bergejolak sepanjang pekan FOMC. Preset .set bawaannya langsung siap pakai.",
      verifiedPurchase: true,
      mt5Broker: "FTMO-Server3",
    },
    {
      slug: "velocity-eurusd-scalper",
      userId: reviewer2.id,
      rating: 4,
      title: "Entri M5 cepat dan presisi untuk akun Raw ECN",
      body: "Di akun Raw ECN dengan spread EURUSD 1–2 poin dan VPS latensi rendah, scalper ini mencetak kurva ekuitas yang sangat mulus. Pastikan menggunakan broker spread tipis agar hasil optimal.",
      verifiedPurchase: true,
      mt5Broker: "Exness Raw Spread MT5",
    },
    {
      slug: "macrotrend-multi-pair",
      userId: reviewer2.id,
      rating: 5,
      title: "Arsitektur multi-simbol MT5 sejati cukup dari satu chart",
      body: "Sangat praktis karena cukup menaruh satu berkas .ex5 di chart EURUSD H1 untuk menyeimbangkan empat pair mayor memakai ukuran lot inverse-ATR. Desain kuantitatif yang matang.",
      verifiedPurchase: true,
      mt5Broker: "Darwinex MT5",
    },
  ];

  for (const rev of reviewsToSeed) {
    const productId = productMap.get(rev.slug);
    if (!productId) continue;
    await prisma.review.upsert({
      where: {
        productId_userId: {
          productId,
          userId: rev.userId,
        },
      },
      update: {
        rating: rev.rating,
        title: rev.title,
        body: rev.body,
        verifiedPurchase: rev.verifiedPurchase,
        mt5Broker: rev.mt5Broker,
      },
      create: {
        productId,
        userId: rev.userId,
        rating: rev.rating,
        title: rev.title,
        body: rev.body,
        verifiedPurchase: rev.verifiedPurchase,
        mt5Broker: rev.mt5Broker,
      },
    });
  }

  console.log(
    `Seed NexaPip selesai! Admin: ${admin.email} | Trader: ${trader.email} | Total EA: ${SEED_PRODUCTS.length}`
  );
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed NexaPip:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
