import prisma from "@/infrastructure/db/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { normalizeCheckoutUrl } from "@/domain/checkoutUrl";
import { inspectEx5Binary } from "@/domain/ex5";
import { saveEx5Binary } from "@/infrastructure/storage/ex5Storage";
import type { EquityPoint, OrderStatus, StrategyCategory } from "@/domain/types";

export interface AdminOverviewPayload {
  metrics: {
    totalRevenueIdr: number;
    totalProducts: number;
    totalOrders: number;
    totalDownloads: number;
  };
  products: {
    id: string;
    slug: string;
    name: string;
    category: string;
    emblemCode: string;
    emblemAccent: string;
    priceIdr: number;
    isPublished: boolean;
    isFeatured: boolean;
    orderCount: number;
    latestVersion: string;
    latestSha256: string | null;
    latestSizeBytes: number;
    releaseCount: number;
  }[];
  orders: {
    id: string;
    orderNumber: string;
    buyerEmail: string;
    buyerName: string;
    productName: string;
    productSlug: string;
    amountIdr: number;
    paymentProvider: string;
    paymentMethod: string;
    status: OrderStatus;
    createdAt: string;
  }[];
}

export async function getAdminOverview(): Promise<AdminOverviewPayload> {
  const [products, orders, totalDownloads] = await Promise.all([
    prisma.product.findMany({
      include: {
        releases: { orderBy: { createdAt: "desc" } },
        orders: {
          where: { status: "PAID" },
          select: { id: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      include: {
        user: { select: { email: true, name: true } },
        product: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.downloadLog.count(),
  ]);

  const paidOrders = orders.filter((o) => o.status === "PAID");
  const totalRevenueIdr = paidOrders.reduce((sum, o) => sum + o.amountIdr, 0);

  return {
    metrics: {
      totalRevenueIdr,
      totalProducts: products.length,
      totalOrders: paidOrders.length,
      totalDownloads,
    },
    products: products.map((p) => {
      const latestRel = p.releases.find((r) => r.isLatest) ?? p.releases[0] ?? null;
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category,
        emblemCode: p.emblemCode,
        emblemAccent: p.emblemAccent,
        priceIdr: p.priceIdr,
        isPublished: p.isPublished,
        isFeatured: p.isFeatured,
        orderCount: p.orders.length,
        latestVersion: latestRel?.version ?? "1.0.0",
        latestSha256: latestRel?.sha256 ?? null,
        latestSizeBytes: latestRel?.fileSizeBytes ?? 0,
        releaseCount: p.releases.length,
      };
    }),
    orders: orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      buyerEmail: o.user.email,
      buyerName: o.user.name,
      productName: o.product.name,
      productSlug: o.product.slug,
      amountIdr: o.amountIdr,
      paymentProvider: o.paymentProvider,
      paymentMethod: o.paymentMethod,
      status: o.status as OrderStatus,
      createdAt: o.createdAt.toISOString(),
    })),
  };
}

function generateBacktestCurve(
  netProfitPct: number,
  maxDrawdownPct: number
): EquityPoint[] {
  const start = 10_000_000;
  const points: EquityPoint[] = [];
  const totalMonths = 12;
  const targetEnd = start * (1 + netProfitPct / 100);
  const now = new Date();

  for (let i = 0; i <= totalMonths; i++) {
    const dt = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (totalMonths - i), 1)
    );
    const label = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
    const t = i / totalMonths;
    const smoothGrowth = start + (targetEnd - start) * Math.pow(t, 1.08);
    const oscillation =
      i === 0 || i === totalMonths
        ? 0
        : Math.sin(i * 1.4) * (maxDrawdownPct * 0.45) * (start / 100);
    const balance = Math.max(start * 0.92, Math.round(smoothGrowth + oscillation));
    const dd =
      i === 0
        ? 0
        : Number(
            Math.max(
              0.3,
              Math.min(maxDrawdownPct, Math.abs(Math.cos(i * 1.3)) * maxDrawdownPct)
            ).toFixed(2)
          );
    const equity = Math.round(balance * (1 - dd / 100));
    points.push({ date: label, balance, equity, drawdownPct: dd });
  }

  return points;
}

export interface CreateOwnedProductInput {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category: StrategyCategory;
  emblemCode: string;
  emblemAccent: string;
  priceIdr: number;
  minDepositIdr: number;
  mt5MinBuild: number;
  recommendedBrokerType: string;
  checkoutUrl?: string;
  symbols: string[];
  timeframes: string[];
  version: string;
  changelog: string;
  presetContent?: string;
  netProfitPct: number;
  maxDrawdownPct: number;
  profitFactor: number;
  winRatePct: number;
  sharpeRatio: number;
  recoveryFactor: number;
  totalTrades: number;
  backtestPeriod: string;
  isFeatured: boolean;
  ex5File: { name: string; buffer: Buffer };
}

export async function createOwnedEx5Product(input: CreateOwnedProductInput) {
  const existing = await prisma.product.findUnique({ where: { slug: input.slug } });
  if (existing) {
    throw new Error("SLUG_ALREADY_EXISTS");
  }

  const inspection = inspectEx5Binary(input.ex5File.name, input.ex5File.buffer);
  if (!inspection.valid) {
    throw new Error(`EX5_INVALID: ${inspection.errors.join(" ")}`);
  }

  const saved = await saveEx5Binary(input.ex5File.buffer, input.slug);
  const equityCurve = generateBacktestCurve(input.netProfitPct, input.maxDrawdownPct);

  const defaultParameters = [
    {
      group: "Manajemen Risiko",
      name: "InpRiskPercentPerTrade",
      type: "double",
      defaultValue: "0.75",
      description: "Ukuran lot dinamis sebagai persentase dari ekuitas akun.",
    },
    {
      group: "Manajemen Risiko",
      name: "InpMaxDailyDrawdownPct",
      type: "double",
      defaultValue: String(
        Math.min(4.5, Math.max(1.5, input.maxDrawdownPct * 0.5)).toFixed(1)
      ),
      description:
        "Batas pemutus arus ekuitas harian yang menutup posisi terbuka saat terlampaui.",
    },
    {
      group: "Filter Eksekusi",
      name: "InpMaxSpreadPoints",
      type: "int",
      defaultValue: "25",
      description: "Batas maksimum spread broker dalam poin sebelum entri dilewati.",
    },
    {
      group: "Identifikasi Order",
      name: "InpMagicNumber",
      type: "int",
      defaultValue: "550108",
      description: "Magic number unik MT5 untuk memisahkan order EA ini dari posisi lain.",
    },
  ];

  const defaultScreenshots = [
    {
      id: "tester-overview",
      title: "Kurva Ekuitas & Keseimbangan Saldo Historis",
      caption: `${input.backtestPeriod} • ${input.symbols.join(", ")} (${input.timeframes.join("/")})`,
      symbol: input.symbols[0] || "XAUUSD",
      timeframe: input.timeframes[0] || "M15",
      variant: "equity",
      highlights: [
        { label: "Profit Bersih", value: `+${input.netProfitPct.toFixed(1)}%` },
        { label: "DD Maks", value: `${input.maxDrawdownPct.toFixed(1)}%` },
        { label: "Profit Factor", value: input.profitFactor.toFixed(2) },
      ],
    },
  ];

  const presetText =
    input.presetContent?.trim() ||
    `; Preset Resmi NexaPip — ${input.name} v${input.version}
; Salin ke folder MQL5\\Presets lalu muat pada tab Inputs EA di MetaTrader 5
InpRiskPercentPerTrade=0.75
InpMaxDailyDrawdownPct=${Math.min(4.5, Math.max(1.5, input.maxDrawdownPct * 0.5)).toFixed(1)}
InpMaxSpreadPoints=25
InpMagicNumber=550108
`;

  const created = await prisma.product.create({
    data: {
      name: input.name,
      slug: input.slug,
      tagline: input.tagline,
      description: input.description,
      category: input.category,
      emblemCode: input.emblemCode,
      emblemAccent: input.emblemAccent,
      priceIdr: input.priceIdr,
      minDepositIdr: input.minDepositIdr,
      mt5MinBuild: input.mt5MinBuild,
      recommendedBrokerType: input.recommendedBrokerType,
      checkoutUrl: normalizeCheckoutUrl(input.checkoutUrl),
      symbols: input.symbols,
      timeframes: input.timeframes,
      features: [
        "Dikompilasi khusus untuk MetaTrader 5 64-bit (.ex5)",
        "Sekali beli untuk kepemilikan permanen (lifetime) tanpa biaya berulang",
        "Dilengkapi pelindung spread, slippage, dan batas drawdown ekuitas",
        "Termasuk berkas preset .set resmi dan pembaruan versi gratis di Koleksi Saya",
      ],
      isFeatured: input.isFeatured,
      isPublished: true,
      netProfitPct: input.netProfitPct,
      maxDrawdownPct: input.maxDrawdownPct,
      profitFactor: input.profitFactor,
      winRatePct: input.winRatePct,
      sharpeRatio: input.sharpeRatio,
      recoveryFactor: input.recoveryFactor,
      totalTrades: input.totalTrades,
      backtestPeriod: input.backtestPeriod,
      equityCurve: equityCurve as unknown as Prisma.InputJsonValue,
      parameters: defaultParameters as unknown as Prisma.InputJsonValue,
      screenshots: defaultScreenshots as unknown as Prisma.InputJsonValue,
      releases: {
        create: [
          {
            version: input.version,
            originalFilename: inspection.originalFilename,
            storageFilename: saved.storageFilename,
            fileSizeBytes: saved.fileSizeBytes,
            sha256: inspection.sha256,
            mt5MinBuild: input.mt5MinBuild,
            changelog: input.changelog,
            presetContent: presetText,
            isLatest: true,
          },
        ],
      },
    },
    include: { releases: true },
  });

  return { product: created, inspection };
}

export async function publishNewEx5Release(input: {
  productId: string;
  version: string;
  mt5MinBuild: number;
  changelog: string;
  presetContent?: string;
  file: { name: string; buffer: Buffer };
}) {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    include: {
      releases: {
        where: { isLatest: true },
        take: 1,
      },
    },
  });
  if (!product) throw new Error("PRODUCT_NOT_FOUND");

  const inspection = inspectEx5Binary(input.file.name, input.file.buffer);
  if (!inspection.valid) {
    throw new Error(`EX5_INVALID: ${inspection.errors.join(" ")}`);
  }

  const saved = await saveEx5Binary(input.file.buffer, product.slug);
  const inheritedPreset =
    input.presetContent?.trim() || product.releases[0]?.presetContent || null;

  const release = await prisma.$transaction(async (tx) => {
    await tx.productRelease.updateMany({
      where: {
        productId: product.id,
        isLatest: true,
      },
      data: { isLatest: false },
    });

    return tx.productRelease.create({
      data: {
        productId: product.id,
        version: input.version,
        originalFilename: inspection.originalFilename,
        storageFilename: saved.storageFilename,
        fileSizeBytes: saved.fileSizeBytes,
        sha256: inspection.sha256,
        mt5MinBuild: input.mt5MinBuild,
        changelog: input.changelog,
        presetContent: inheritedPreset,
        isLatest: true,
      },
    });
  });

  return { release, inspection };
}

export async function updateOrderStatusByAdmin(
  orderId: string,
  status: OrderStatus
) {
  const existing = await prisma.order.findUnique({ where: { id: orderId } });
  if (!existing) {
    throw new Error("ORDER_NOT_FOUND");
  }

  return prisma.order.update({
    where: { id: orderId },
    data: {
      status,
      paidAt: status === "PAID" ? existing.paidAt ?? new Date() : null,
    },
  });
}
