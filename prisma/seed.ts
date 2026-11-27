import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import prisma from "../src/infrastructure/db/prisma";
import type { Prisma } from "../src/generated/prisma/client";
import { hashPassword } from "../src/infrastructure/auth/password";
import { inspectEx5Binary } from "../src/domain/ex5";
import { saveDeterministicSeedEx5Binary } from "../src/infrastructure/storage/ex5Storage";
import type { EaParameter, StrategyCategory } from "../src/domain/types";

interface RealProductSpec {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: StrategyCategory;
  emblemCode: string;
  emblemAccent: string;
  priceIdr: number;
  originalPriceIdr: number | null;
  minDepositIdr: number;
  mt5MinBuild: number;
  recommendedBrokerType: string;
  checkoutUrl: string;
  symbols: string[];
  timeframes: string[];
  features: string[];
  isFeatured: boolean;
  version: string;
  changelog: string;
  sourceEx5Path: string;
  downloadFilename: string;
  storageFilename: string;
  parameters: EaParameter[];
  presetContent: string;
}

const ROOT = process.cwd();

const REAL_PRODUCTS: RealProductSpec[] = [
  {
    slug: "quantgridpro-v6",
    name: "QuantGridPro v6.0",
    tagline:
      "Institutional Multi-Pair Adaptive Grid & Regime Scalper dengan MA44+ATR Band, Regime Switch (ADX+ER), Dynamic Auto-Hedge CloseBy, Smart Pruning & News Calendar MT5.",
    description:
      "QuantGridPro v6.0 adalah Expert Advisor MetaTrader 5 (.ex5) arsitektur institusional untuk akun Cent (USC), Standard, maupun Raw-Zero dengan deteksi otomatis mata uang akun (USC/IDR/USD/EUR/JPY) dan profil instrumen (FX, XAUUSD, Crypto, Indeks). Mesin entri memadukan SMA 44 dengan deviasi ATR Band agar terhindar dari chop sempit, lalu menyaring arah tren menggunakan Regime Switch berbasis ADX(14) dan Kaufman Efficiency Ratio(20) sehingga entri counter-trend otomatis dijeda saat tren kuat. Manajemen posisi dilengkapi Hybrid ATR + Geometric Staged Grid (5 layer per grup), Dynamic Auto-Hedge 2 arah + TRADE_ACTION_CLOSE_BY (hemat 1x spread), Smart Grid Pruning ('Close-Farthest' dari reserve profit hedge), Group-Scaled Trailing SL+, Dynamic Daily Profit 5H Rolling Block dengan Grossman-Zhou Ratchet & House-Money Boost, Filter Berita High-Impact bawaan MT5 (Zero DLL), serta Split Modular ARGB Canvas HUD interaktif + indikator tertanam DualMA (MA44 & MA332).",
    category: "GRID_HEDGING",
    emblemCode: "QGP6",
    emblemAccent: "emerald",
    priceIdr: 890_000,
    originalPriceIdr: 1_200_000,
    minDepositIdr: 5_000_000,
    mt5MinBuild: 4260,
    recommendedBrokerType: "Akun MT5 Hedging (Cent / Standard / Raw ECN) dengan dukungan CloseBy",
    checkoutUrl: "https://nexapip.myr.id/catalog/quantgridpro",
    symbols: ["XAUUSD", "EURUSD", "GBPUSD", "BTCUSD", "US30"],
    timeframes: ["M1", "M5", "M15"],
    features: [
      "Sinyal Entri MA44 + ATR Deviation Band (InpEntryAtrBandMult 0.35) untuk menyaring konsolidasi sempit",
      "Regime Switch Institusional: ADX(14) + Kaufman Efficiency Ratio(20) otomatis menjeda counter-trend saat Strong Uptrend/Downtrend",
      "Hybrid ATR + Geometric Staged Grid: 5 layer per grup, jarak dasar adaptif ATR, ekspansi geometris 1.20x (maks 2.50x) & rem DD ekuitas 25%",
      "Dynamic Auto-Hedge 2 Arah (trigger 20 layer, rasio 35% dinamis) + TRADE_ACTION_CLOSE_BY untuk menghemat 1x spread",
      "Smart Grid Pruning ('Close-Farthest'): menyisihkan 55% profit realisasi hedge/lawan ke Reserve Pool untuk memangkas layer terjauh",
      "Group-Scaled Profit Trailing SL+ (+5 pips per kenaikan grup di atas Effective BEP) & Async Bulk Close",
      "Dynamic Daily Profit 5-Jam Rolling Block: Grossman-Zhou Ratchet Lock 70%, bobot sesi UTC (Asia/London/Overlap/Rollover Dead Zone) & House-Money Boost",
      "Native MQL5 Economic Calendar News Filter (Zero DLL): jeda otomatis 20 menit sebelum & 15 menit sesudah berita High Impact",
      "Split Modular ARGB Canvas HUD (Left Execution Rail + Bottom Telemetry Dock) tema Dark Obsidian / Crisp Swiss Light + Ask-Line Countdown & DualMA tertanam",
    ],
    isFeatured: true,
    version: "6.0.0",
    changelog:
      "v6.0.0: Rilis resmi biner .ex5 QuantGridPro v6.0 dengan Split Modular ARGB HUD, Regime Switch (ADX+ER), Smart Grid Pruning, Dynamic 5H Ratchet, dan Native MT5 News Filter.",
    sourceEx5Path: "QuantGridPro_v6.ex5",
    downloadFilename: "QuantGridPro_v6.ex5",
    storageFilename: "quantgridpro-v6-6.0.0.ex5",
    parameters: [
      {
        group: "1. Identitas & Profil Akun",
        name: "InpAssetProfile",
        type: "ENUM_ASSET_PROFILE",
        defaultValue: "PROFILE_AUTO",
        description: "Auto-deteksi kelas aset (FX Major/Minor, Gold XAUUSD, Crypto, atau Indeks CFD) serta auto-deteksi akun Cent/Standard/Raw.",
      },
      {
        group: "2. Capital Scaling",
        name: "InpLotMode",
        type: "ENUM_LOT_MODE",
        defaultValue: "LOT_MODE_FIXED",
        description: "Pilih Fixed Base Lot (0.01) atau Auto Volatility-Targeted Compounding (InpRiskPctPerCycle 1.5% / Survival 450 pips).",
      },
      {
        group: "2. Capital Scaling",
        name: "InpMaxNewEntryDDPct",
        type: "double",
        defaultValue: "25.0",
        description: "Rem Drawdown % Ekuitas: menjeda pembukaan siklus baru saat DD melampaui ambang batas tanpa cut loss paksa.",
      },
      {
        group: "3. Staged Grid Adaptif",
        name: "InpBatchStepLayers",
        type: "int",
        defaultValue: "5",
        description: "Jumlah layer per grup bertingkat dengan jarak adaptif ATR(14, M5) dan ekspansi geometris 1.20x per grup.",
      },
      {
        group: "4. Sinyal & Regime Switch",
        name: "InpEnableRegimeFilter",
        type: "bool",
        defaultValue: "true",
        description: "Aktifkan deteksi Regime (ADX >= 28.0 & Kaufman ER >= 0.48 pada M5) + filter spread maksimal (12.0 pips).",
      },
      {
        group: "5. Dynamic Auto-Hedge",
        name: "InpHedgeTriggerLayers",
        type: "int",
        defaultValue: "20",
        description: "Mengaktifkan Auto-Hedge 2 arah (rasio dinamis 35%) + TRADE_ACTION_CLOSE_BY saat layer mencapai ambang.",
      },
      {
        group: "6. Smart Grid Pruning",
        name: "InpPruneStartLayers",
        type: "int",
        defaultValue: "10",
        description: "Mulai memangkas layer terjauh memakai 55% reserve profit hedge/lawan dengan buffer profit bersih minimal 10%.",
      },
      {
        group: "7. Trailing SL+",
        name: "InpBaseTrailingPips",
        type: "double",
        defaultValue: "10.0",
        description: "Aktivasi Trailing SL+ grup 1 (10 pips > Effective BEP, bonus +5p/grup, jarak trailing 5p, step 1p).",
      },
      {
        group: "8. Dynamic Daily Profit",
        name: "InpBaseBlockTargetPct",
        type: "double",
        defaultValue: "0.50",
        description: "Target profit per blok 5 jam dengan Grossman-Zhou Ratchet Floor 70%, bobot sesi UTC, dan House-Money Boost (hingga 1.50x).",
      },
      {
        group: "9. News Filter MT5",
        name: "InpEnableNewsFilter",
        type: "bool",
        defaultValue: "true",
        description: "Filter kalender ekonomi bawaan MT5 (Zero DLL): pause siklus baru 20 menit sebelum & 15 menit sesudah berita High Impact.",
      },
      {
        group: "10. Modular HUD",
        name: "InpShowHUD",
        type: "bool",
        defaultValue: "true",
        description: "Menampilkan Split Modular ARGB HUD (Left Rail + Bottom Dock), Ask-Line Countdown, serta DualMA (MA44 & MA332) di chart.",
      },
    ],
    presetContent: `; Preset Resmi NexaPip — QuantGridPro v6.0
; Platform: MetaTrader 5 (.ex5) Build 4260+ (Hedging Account)
InpAssetProfile=0
InpAutoDetectPips=true
InpLotMode=0
InpBaseLot=0.01
InpMaxNewEntryDDPct=25.0
InpBatchStepLayers=5
InpGridDistancePips=15.0
InpUseAtrAdaptiveGrid=true
InpGroupStepFactor=1.20
InpMAPeriod=44
InpEntryAtrBandMult=0.35
InpEnableRegimeFilter=true
InpTrendADXThreshold=28.0
InpTrendERThreshold=0.48
InpEnableSpreadFilter=true
InpMaxSpreadPips=12.0
InpEnableHedge=true
InpHedgeTriggerLayers=20
InpUseCloseBySpreadSaver=true
InpEnableGridPruning=true
InpPruneStartLayers=10
InpDynamicTrailing=true
InpBaseTrailingPips=10.0
InpEnableDynDailyProfit=true
InpProfitBlockHours=5
InpBaseBlockTargetPct=0.50
InpRatchetLockPct=70.0
InpEnableNewsFilter=true
InpNewsBeforeMinutes=20
InpNewsAfterMinutes=15
InpShowHUD=true
`,
  },
  {
    slug: "scalpzone-ea-v5",
    name: "ScalpZone EA v5.10",
    tagline:
      "Quantum Precision Hunter — Adaptive Donchian & ATR Straddle Breakout EA dengan Dynamic Auto-Lot Compounding, Strict H1 EMA Trend Filter & 5-Stage Profit Ratchet.",
    description:
      "ScalpZone EA v5.10 ('Quantum Precision Hunter') adalah Expert Advisor scalping breakout MetaTrader 5 (.ex5) berbasis pending order straddle (Buy Stop / Sell Stop) yang membidik ekspansi momentum presisi. Mesin straddle dapat berjalan dalam mode Adaptive Dynamic ATR (ATR 14 M15 x 1.1 dengan clamp 25–80 pips) maupun Donchian High/Low Channel (24 bar M15 + buffer 10 pips), otomatis membatalkan pending lawan saat satu sisi terpicu agar bebas posisi berlawanan ganda. Setiap posisi terlindungi Initial Stop Loss ketat (26 pips), Dynamic Auto-Lot Risk Compounding berbasis OrderCalcMargin (batas 70% free margin), filter tren H1 Dual-EMA (EMA 15 vs EMA 45 mode Strict), Spread Guard (maks 3.5 pips), Post-Loss Anti-Whipsaw Shield (600 detik), serta 5-Stage High-Yield Profit Ratchet hingga Dynamic Runner Trail (TP maks 350 pips) dan Animated Glassmorphism Dashboard di chart MT5.",
    category: "SCALPER",
    emblemCode: "SZ5",
    emblemAccent: "gold",
    priceIdr: 800_000,
    originalPriceIdr: 1_000_000,
    minDepositIdr: 2_000_000,
    mt5MinBuild: 4260,
    recommendedBrokerType: "Raw ECN / Spread Tipis (< 3.5 pips) dengan Eksekusi Pending Stop Cepat",
    checkoutUrl: "https://nexapip.myr.id/catalog/scalpzone-ea-v510",
    symbols: ["XAUUSD", "EURUSD", "GBPUSD"],
    timeframes: ["M15", "H1"],
    features: [
      "Dual-Mode Straddle & Channel Breakout: Adaptive ATR(14) M15 (clamp 25–80 pips) atau Donchian Channel 24 bar + buffer 10 pips",
      "Auto-Cancel Opposite Pending (InpCancelOppositePending = true) + proteksi wajib Initial Stop Loss 26 pips & Runner TP 350 pips",
      "Dynamic Auto-Lot Risk Compounding (InpRiskPercentBalance 5.5%) dilengkapi FitLotToMarginAndLimits (batas 70% free margin) & OrderCheck",
      "Strict H1 Dual-EMA Trend Filter: menyaring arah breakout memakai EMA(15) vs EMA(45) pada H1 (Strict / Asymmetric)",
      "Multi-Stage High-Yield Profit Ratchet 5 Tahap: BE (+16p -> kunci +4p), Step 1 (+28p -> +20p), Step 2 (+50p -> +38p), Step 3 (+85p -> +68p), Runner Trail (+130p / jarak 20p)",
      "Spread Guard (maks 3.5 pips) & Cooldown Shield: jeda re-entry normal 60 detik + Post-Loss Anti-Whipsaw Shield 600 detik",
      "Filter Jam Trading & Sesi Global (Asia / London / NewYork / London-NY) plus Daily Profit Target, Daily Max Loss Circuit Breaker & Max Trades/Losses Per Day",
      "Animated Glassmorphism Dashboard (CDashboardUI) langsung di chart MetaTrader 5 dengan telemetri posisi, spread, tren H1, dan hitung mundur cooldown",
    ],
    isFeatured: true,
    version: "5.10",
    changelog:
      "v5.10: Rilis resmi biner .ex5 ScalpZone EA 'Quantum Precision Hunter' dengan 5-Stage Profit Ratchet, Post-Loss Anti-Whipsaw Shield, dan Glassmorphism Dashboard.",
    sourceEx5Path: "ScalpZone_EA (1).ex5",
    downloadFilename: "ScalpZone_EA_v5.10.ex5",
    storageFilename: "scalpzone-ea-5.10.ex5",
    parameters: [
      {
        group: "General & Comments",
        name: "InpMagic",
        type: "ulong",
        defaultValue: "20260811",
        description: "Magic Number unik MT5 untuk isolasi order dan pelacakan histori transaksi ScalpZone EA.",
      },
      {
        group: "General & Comments",
        name: "InpTradeBuyComment",
        type: "string",
        defaultValue: "ScalpZone Buy / Sell",
        description: "Komentar order Buy & Sell yang dapat dikustomisasi (pembaruan atas masukan pembeli sejak v5.10).",
      },
      {
        group: "Dynamic Auto-Lot",
        name: "InpEnableCompounding",
        type: "bool",
        defaultValue: "true",
        description: "Aktifkan kalkulasi lot otomatis berbasis % Balance (5.5%) terhadap jarak Initial SL, dengan pembatas margin 70%.",
      },
      {
        group: "Straddle & Breakout",
        name: "InpStraddleType",
        type: "ENUM_STRADDLE_MODE",
        defaultValue: "MODE_STATIC_ATR",
        description: "Mode jarak straddle: Adaptive ATR (MODE_STATIC_ATR) atau Donchian Channel 24 bar M15 (MODE_HIGHLOW_CHANNEL).",
      },
      {
        group: "Straddle & Breakout",
        name: "InpInitialSLPips",
        type: "int",
        defaultValue: "26",
        description: "Initial Stop Loss (26 pips) & Runner Take Profit maksimum (350 pips) dengan pembatalan pending lawan otomatis.",
      },
      {
        group: "ATR Volatility",
        name: "InpEnableDynamicATR",
        type: "bool",
        defaultValue: "true",
        description: "Jarak pending order adaptif ATR(14) M15 x 1.1 dengan batas aman 25–80 pips.",
      },
      {
        group: "Trend Bias Filter",
        name: "InpTrendFilterMode",
        type: "ENUM_TREND_MODE",
        defaultValue: "TREND_MODE_STRICT",
        description: "Filter arah tren H1 menggunakan Fast EMA(15) vs Slow EMA(45) (Strict = hanya searah tren).",
      },
      {
        group: "Spread & Cooldown",
        name: "InpMaxAllowedSpreadPips",
        type: "double",
        defaultValue: "3.5",
        description: "Batas spread maksimum (3.5 pips), cooldown normal 60 detik, dan Post-Loss Anti-Whipsaw Shield 600 detik.",
      },
      {
        group: "5-Stage Profit Ratchet",
        name: "InpBERunPips",
        type: "int",
        defaultValue: "16",
        description: "Tangga pengunci profit bertingkat: BE (+16p->+4p), Step1 (+28p->+20p), Step2 (+50p->+38p), Step3 (+85p->+68p), Runner (+130p / 20p).",
      },
      {
        group: "Time & Session Filter",
        name: "InpUseTradingHourFilter",
        type: "bool",
        defaultValue: "true",
        description: "Jendela jam trading aktif (08:00–18:00 waktu server) dan opsi filter sesi Asia/London/NewYork/London-NY.",
      },
      {
        group: "Daily Circuit Breakers",
        name: "InpEnableDailyLossLimit",
        type: "bool",
        defaultValue: "false",
        description: "Pemutus arus harian opsional berdasarkan target profit ($/%), batas rugi harian ($/%), maks trade, atau maks loss.",
      },
      {
        group: "Dashboard UI",
        name: "InpShowDashboard",
        type: "bool",
        defaultValue: "true",
        description: "Tampilkan Animated Glassmorphism Dashboard di chart MT5 (X=20, Y=35).",
      },
    ],
    presetContent: `; Preset Resmi NexaPip — ScalpZone EA v5.10
; Platform: MetaTrader 5 (.ex5) Build 4260+
InpShowDashboard=true
InpMagic=20260811
InpTradeBuyComment=ScalpZone Buy
InpTradeSellComment=ScalpZone Sell
InpFixedLot=0.05
InpEnableCompounding=true
InpRiskPercentBalance=5.5
InpStraddleType=0
InpDonchianLookback=24
InpDonchianBufferPips=10
InpFixedDistancePips=44
InpInitialSLPips=26
InpTargetTPPips=350
InpCancelOppositePending=true
InpMaxAllowedSpreadPips=3.5
InpCooldownSeconds=60
InpPostLossCooldownSec=600
InpEnableDynamicATR=true
InpATRTimePeriod=14
InpATRMultiplierValue=1.1
InpMinAllowedDistance=25
InpMaxAllowedDistance=80
InpEnableTrendFilter=true
InpTrendFilterMode=1
InpH1FastEMA=15
InpH1SlowEMA=45
InpBERunPips=16
InpBELockPips=4
InpStep1TriggerPips=28
InpStep1LockPips=20
InpStep2TriggerPips=50
InpStep2LockPips=38
InpStep3TriggerPips=85
InpStep3LockPips=68
InpRunnerTrailTriggerPips=130
InpRunnerTrailDistPips=20
InpUseTradingHourFilter=true
InpTradeStartHour=8
InpTradeEndHour=18
`,
  },
];

const SCALPZONE_VERIFIED_REVIEWS = [
  {
    externalRef: "mql5-scalpzone-qq733156-20260827",
    authorName: "qq733156",
    purchaseSource: "MQL5 Market",
    rating: 5,
    title: "Hasil pengujian bagus, butuh template preset .set agar lebih praktis",
    body: "My testing results are decent, but I hope the author can provide some parameter templates. Especially with the new version, there are too many adjustable parameters, which is quite troublesome for me",
    verifiedPurchase: true,
    mt5Broker: null,
    createdAt: new Date("2026-08-27T02:04:00+07:00"),
    developerReply:
      "thank u sir, later i'll give the set files and easy parameter for user experience",
    developerReplyBy: "M Vicky Mosafan",
    developerReplyAt: new Date("2026-08-27T02:44:00+07:00"),
  },
  {
    externalRef: "mql5-scalpzone-soranat-amsri-20260826",
    authorName: "SORANAT AMSRI",
    purchaseSource: "MQL5 Market",
    rating: 5,
    title: "Konsep breakout berbeda, teruji akun live TMGM & update v5.10 lancar",
    body: [
      "28-08-2026",
      "I move to version 5.10 now. All updates is working good.",
      "26-08-2026",
      "This EA has a very good concept and is clearly different from other breakout EAs on the market.",
      "The developer is enthusiastic, open to feedback, and constantly improving the EA.",
      "However, while the standard settings show good results in backtesting, they don't generate significant profits on a live trading account, which is characteristic of this type of EA.",
      "Ultimately, you need to find the optimal settings for your broker.",
      "I've now tested it on a live trading account on TMGM with my own settings, and the results are quite good.",
      "I hope you will continue to develop it further.",
      "P.S. I'm still using version 3.38 as it's the most stable for me right now.",
    ].join("\n"),
    verifiedPurchase: true,
    mt5Broker: "TMGM Live",
    createdAt: new Date("2026-08-26T00:48:00+07:00"),
    developerReply: "thank u sir, later i'll make a sygnal for help the client",
    developerReplyBy: "M Vicky Mosafan",
    developerReplyAt: new Date("2026-08-27T02:46:00+07:00"),
  },
  {
    externalRef: "mql5-scalpzone-devilcode-20260821",
    authorName: "devilcode",
    purchaseSource: "MQL5 Market",
    rating: 5,
    title: "Usulan parameter komentar order (sudah hadir di v5.10)",
    body: "Hello, I've bought your EA. Would you mind adding an input parameter for customizing order comments? It helps clients manage trades conveniently. The current hard-coded comments are `lawansopbuy` and `lawanstpsell`. Please make them editable in the EA settings. Thanks.",
    verifiedPurchase: true,
    mt5Broker: null,
    createdAt: new Date("2026-08-21T06:01:00+07:00"),
    developerReply:
      "Hi there! First of all, thank you so much for purchasing the EA and for your support. That is a fantastic suggestion. I completely agree that having customizable order comments will make trade management much easier for you and other clients. I will definitely add an input parameter in the EA settings so you can easily change the lawanstopbuy and lawanstopsell comments to whatever you prefer. I'll work on this update right away and let you know as soon as the new version is ready to download. Thanks again for the great feedback!",
    developerReplyBy: "M Vicky Mosafan",
    developerReplyAt: new Date("2026-08-21T06:17:00+07:00"),
  },
] as const;

async function cleanupLegacyStorageAndDb() {
  const keepStorageNames = new Set(REAL_PRODUCTS.map((p) => p.storageFilename));
  const keepSlugs = new Set(REAL_PRODUCTS.map((p) => p.slug));

  // Bersihkan seluruh berkas biner seed dummy lama di storage/ex5/
  const storageDir = path.resolve(ROOT, "storage", "ex5");
  await fs.mkdir(storageDir, { recursive: true });
  const existingFiles = await fs.readdir(storageDir);
  for (const file of existingFiles) {
    if (file === ".gitkeep" || keepStorageNames.has(file)) continue;
    if (file.startsWith("seed-") || file.endsWith(".ex5")) {
      await fs.unlink(path.join(storageDir, file)).catch(() => undefined);
    }
  }

  // Hapus produk/rilis dummy lama dan akun demo lama (pertahankan ulasan/pesanan riil)
  await prisma.user.deleteMany({
    where: {
      email: { in: ["trader@nexapip.id", "quant@nexapip.id"] },
    },
  });
  await prisma.order.deleteMany({
    where: {
      product: { slug: { notIn: Array.from(keepSlugs) } },
    },
  });
  await prisma.productRelease.deleteMany({
    where: {
      product: { slug: { notIn: Array.from(keepSlugs) } },
    },
  });
  await prisma.product.deleteMany({
    where: {
      slug: { notIn: Array.from(keepSlugs) },
    },
  });
}

async function main() {
  console.log("Menjalankan sinkronisasi data riil NexaPip Marketplace...");

  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "AdminNP!2026";
  const adminPasswordHash = await hashPassword(adminPassword);

  const admin = await prisma.user.upsert({
    where: { email: "admin@nexapip.id" },
    update: {
      name: "Vicky Mosafan — Studio NexaPip",
      role: "ADMIN",
      passwordHash: adminPasswordHash,
    },
    create: {
      email: "admin@nexapip.id",
      name: "Vicky Mosafan — Studio NexaPip",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  await cleanupLegacyStorageAndDb();

  for (const spec of REAL_PRODUCTS) {
    const sourcePath = path.resolve(ROOT, spec.sourceEx5Path);
    const binBuf = await fs.readFile(sourcePath);
    const inspection = inspectEx5Binary(spec.downloadFilename, binBuf);
    if (!inspection.valid) {
      throw new Error(
        `Validasi .ex5 gagal untuk ${spec.sourceEx5Path}: ${inspection.errors.join("; ")}`
      );
    }

    const saved = await saveDeterministicSeedEx5Binary(binBuf, spec.storageFilename);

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
        originalPriceIdr: spec.originalPriceIdr,
        minDepositIdr: spec.minDepositIdr,
        mt5MinBuild: spec.mt5MinBuild,
        recommendedBrokerType: spec.recommendedBrokerType,
        checkoutUrl: spec.checkoutUrl,
        symbols: spec.symbols,
        timeframes: spec.timeframes,
        features: spec.features,
        isFeatured: spec.isFeatured,
        isPublished: true,
        netProfitPct: 0,
        maxDrawdownPct: 0,
        profitFactor: 0,
        winRatePct: 0,
        sharpeRatio: 0,
        recoveryFactor: 0,
        totalTrades: 0,
        backtestPeriod: "Menunggu Laporan Strategy Tester",
        modelingQuality: "Biner Asli MetaEditor 5 (.ex5)",
        equityCurve: [] as unknown as Prisma.InputJsonValue,
        parameters: spec.parameters as unknown as Prisma.InputJsonValue,
        screenshots: [] as unknown as Prisma.InputJsonValue,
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
        originalPriceIdr: spec.originalPriceIdr,
        minDepositIdr: spec.minDepositIdr,
        mt5MinBuild: spec.mt5MinBuild,
        recommendedBrokerType: spec.recommendedBrokerType,
        checkoutUrl: spec.checkoutUrl,
        symbols: spec.symbols,
        timeframes: spec.timeframes,
        features: spec.features,
        isFeatured: spec.isFeatured,
        isPublished: true,
        netProfitPct: 0,
        maxDrawdownPct: 0,
        profitFactor: 0,
        winRatePct: 0,
        sharpeRatio: 0,
        recoveryFactor: 0,
        totalTrades: 0,
        backtestPeriod: "Menunggu Laporan Strategy Tester",
        modelingQuality: "Biner Asli MetaEditor 5 (.ex5)",
        equityCurve: [] as unknown as Prisma.InputJsonValue,
        parameters: spec.parameters as unknown as Prisma.InputJsonValue,
        screenshots: [] as unknown as Prisma.InputJsonValue,
      },
    });

    await prisma.productRelease.upsert({
      where: { storageFilename: saved.storageFilename },
      update: {
        productId: product.id,
        version: spec.version,
        originalFilename: spec.downloadFilename,
        fileSizeBytes: saved.fileSizeBytes,
        sha256: inspection.sha256,
        mt5MinBuild: spec.mt5MinBuild,
        changelog: spec.changelog,
        presetContent: spec.presetContent,
        isLatest: true,
      },
      create: {
        productId: product.id,
        version: spec.version,
        originalFilename: spec.downloadFilename,
        storageFilename: saved.storageFilename,
        fileSizeBytes: saved.fileSizeBytes,
        sha256: inspection.sha256,
        mt5MinBuild: spec.mt5MinBuild,
        changelog: spec.changelog,
        presetContent: spec.presetContent,
        isLatest: true,
      },
    });

    if (spec.slug === "scalpzone-ea-v5") {
      for (const rev of SCALPZONE_VERIFIED_REVIEWS) {
        const existingRev = await prisma.review.findFirst({
          where: { externalRef: rev.externalRef },
          select: { id: true },
        });
        if (existingRev) {
          await prisma.review.update({
            where: { id: existingRev.id },
            data: {
              productId: product.id,
              authorName: rev.authorName,
              purchaseSource: rev.purchaseSource,
              rating: rev.rating,
              title: rev.title,
              body: rev.body,
              verifiedPurchase: rev.verifiedPurchase,
              mt5Broker: rev.mt5Broker,
              developerReply: rev.developerReply,
              developerReplyBy: rev.developerReplyBy,
              developerReplyAt: rev.developerReplyAt,
              createdAt: rev.createdAt,
            },
          });
        } else {
          await prisma.review.create({
            data: {
              productId: product.id,
              userId: null,
              externalRef: rev.externalRef,
              authorName: rev.authorName,
              purchaseSource: rev.purchaseSource,
              rating: rev.rating,
              title: rev.title,
              body: rev.body,
              verifiedPurchase: rev.verifiedPurchase,
              mt5Broker: rev.mt5Broker,
              developerReply: rev.developerReply,
              developerReplyBy: rev.developerReplyBy,
              developerReplyAt: rev.developerReplyAt,
              createdAt: rev.createdAt,
            },
          });
        }
      }
    }
  }

  console.log(
    `Sinkronisasi selesai! Admin: ${admin.email} | Produk Riil (.ex5): ${REAL_PRODUCTS.map((p) => p.name).join(", ")} | Ulasan Terverifikasi ScalpZone: ${SCALPZONE_VERIFIED_REVIEWS.length}`
  );
}

main()
  .catch((err) => {
    console.error("Gagal menyinkronkan data riil NexaPip:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
