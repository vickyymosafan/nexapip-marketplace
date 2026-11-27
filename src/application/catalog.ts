import prisma from "@/infrastructure/db/prisma";
import type {
  EaParameter,
  EaScreenshotSpec,
  EquityPoint,
  StrategyCategory,
} from "@/domain/types";

export interface CatalogProductSummary {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: StrategyCategory;
  emblemCode: string;
  emblemAccent: string;
  priceIdr: number;
  originalPriceIdr: number | null;
  minDepositIdr: number;
  mt5MinBuild: number;
  recommendedBrokerType: string;
  checkoutUrl: string | null;
  symbols: string[];
  timeframes: string[];
  isFeatured: boolean;
  netProfitPct: number;
  maxDrawdownPct: number;
  profitFactor: number;
  winRatePct: number;
  sharpeRatio: number;
  recoveryFactor: number;
  totalTrades: number;
  backtestPeriod: string;
  modelingQuality: string;
  latestVersion: string;
  avgRating: number;
  reviewCount: number;
  purchaseCount: number;
  equitySparkline: number[];
}

export interface ProductDetailView extends CatalogProductSummary {
  description: string;
  features: string[];
  equityCurve: EquityPoint[];
  parameters: EaParameter[];
  screenshots: EaScreenshotSpec[];
  latestRelease: {
    id: string;
    version: string;
    originalFilename: string;
    fileSizeBytes: number;
    sha256: string;
    mt5MinBuild: number;
    changelog: string;
    presetContent: string | null;
    createdAt: string;
  } | null;
  releaseHistory: {
    id: string;
    version: string;
    originalFilename: string;
    fileSizeBytes: number;
    sha256: string;
    mt5MinBuild: number;
    changelog: string;
    createdAt: string;
  }[];
  reviews: {
    id: string;
    rating: number;
    title: string;
    body: string;
    verifiedPurchase: boolean;
    purchaseSource: string;
    mt5Broker: string | null;
    authorName: string;
    developerReply: string | null;
    developerReplyBy: string | null;
    developerReplyAt: string | null;
    createdAt: string;
  }[];
}

export interface Section3IntegrityTarget {
  id: string;
  slug: string;
  name: string;
  category: StrategyCategory;
  emblemCode: string;
  emblemAccent: string;
  priceIdr: number;
  originalPriceIdr: number | null;
  mt5MinBuild: number;
  recommendedBrokerType: string;
  symbols: string[];
  timeframes: string[];
  featureCount: number;
  parameterCount: number;
  reviewCount: number;
  avgRating: number;
  totalTrades: number;
  netProfitPct: number;
  maxDrawdownPct: number;
  profitFactor: number;
  equitySparkline: number[];
  latestRelease: {
    version: string;
    originalFilename: string;
    fileSizeBytes: number;
    sha256: string;
    mt5MinBuild: number;
    hasPreset: boolean;
    createdAt: string;
  } | null;
}

/**
 * Mengambil snapshot integritas biner .ex5 riil dari PostgreSQL untuk Section 03.
 * Hanya mengekspos metadata rilis terkompilasi publik (SHA-256, nama .ex5, ukuran byte) tanpa kode sumber .mq5.
 */
export async function listSection3IntegrityTargets(): Promise<Section3IntegrityTarget[]> {
  const rows = await prisma.product.findMany({
    where: { isPublished: true },
    include: {
      releases: {
        where: { isLatest: true },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          version: true,
          originalFilename: true,
          fileSizeBytes: true,
          sha256: true,
          mt5MinBuild: true,
          presetContent: true,
          createdAt: true,
        },
      },
      reviews: {
        select: { rating: true },
      },
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: 4,
  });

  return rows.map((p) => {
    const rel = p.releases[0] ?? null;
    const reviewCount = p.reviews.length;
    const avgRating =
      reviewCount > 0
        ? Number(
            (p.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
          )
        : 0;
    const curve = Array.isArray(p.equityCurve)
      ? (p.equityCurve as unknown as EquityPoint[])
      : [];
    const params = Array.isArray(p.parameters)
      ? (p.parameters as unknown as EaParameter[])
      : [];

    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category as StrategyCategory,
      emblemCode: p.emblemCode,
      emblemAccent: p.emblemAccent,
      priceIdr: p.priceIdr,
      originalPriceIdr: p.originalPriceIdr ?? null,
      mt5MinBuild: rel?.mt5MinBuild ?? p.mt5MinBuild,
      recommendedBrokerType: p.recommendedBrokerType,
      symbols: p.symbols,
      timeframes: p.timeframes,
      featureCount: p.features.length,
      parameterCount: params.length,
      reviewCount,
      avgRating,
      totalTrades: p.totalTrades,
      netProfitPct: p.netProfitPct,
      maxDrawdownPct: p.maxDrawdownPct,
      profitFactor: p.profitFactor,
      equitySparkline: curve.map((pt) => pt.equity),
      latestRelease: rel
        ? {
            version: rel.version,
            originalFilename: rel.originalFilename,
            fileSizeBytes: rel.fileSizeBytes,
            sha256: rel.sha256,
            mt5MinBuild: rel.mt5MinBuild,
            hasPreset: Boolean(rel.presetContent?.trim()),
            createdAt: rel.createdAt.toISOString(),
          }
        : null,
    };
  });
}

export interface CatalogQueryFilters {
  category?: StrategyCategory | "ALL";
  search?: string;
  symbol?: string;
  maxDrawdown?: number;
  sort?: "popular" | "rating" | "newest" | "price_asc" | "price_desc" | "drawdown" | "profit";
}

export async function listCatalogProducts(
  filters: CatalogQueryFilters = {}
): Promise<CatalogProductSummary[]> {
  const rows = await prisma.product.findMany({
    where: {
      isPublished: true,
      ...(filters.category && filters.category !== "ALL"
        ? { category: filters.category }
        : {}),
      ...(filters.maxDrawdown ? { maxDrawdownPct: { lte: filters.maxDrawdown } } : {}),
    },
    include: {
      releases: {
        where: { isLatest: true },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { version: true },
      },
      reviews: {
        select: { rating: true },
      },
      orders: {
        where: { status: "PAID" },
        select: { id: true },
      },
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });

  let mapped: CatalogProductSummary[] = rows.map((p) => {
    const latestRel = p.releases[0];
    const reviewCount = p.reviews.length;
    const avgRating =
      reviewCount > 0
        ? Number(
            (p.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
          )
        : 0;
    const curve = Array.isArray(p.equityCurve)
      ? (p.equityCurve as unknown as EquityPoint[])
      : [];

    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      category: p.category as StrategyCategory,
      emblemCode: p.emblemCode,
      emblemAccent: p.emblemAccent,
      priceIdr: p.priceIdr,
      originalPriceIdr: p.originalPriceIdr ?? null,
      minDepositIdr: p.minDepositIdr,
      mt5MinBuild: p.mt5MinBuild,
      recommendedBrokerType: p.recommendedBrokerType,
      checkoutUrl: p.checkoutUrl ?? null,
      symbols: p.symbols,
      timeframes: p.timeframes,
      isFeatured: p.isFeatured,
      netProfitPct: p.netProfitPct,
      maxDrawdownPct: p.maxDrawdownPct,
      profitFactor: p.profitFactor,
      winRatePct: p.winRatePct,
      sharpeRatio: p.sharpeRatio,
      recoveryFactor: p.recoveryFactor,
      totalTrades: p.totalTrades,
      backtestPeriod: p.backtestPeriod,
      modelingQuality: p.modelingQuality,
      latestVersion: latestRel?.version ?? "1.0.0",
      avgRating,
      reviewCount,
      purchaseCount: p.orders.length,
      equitySparkline: curve.map((pt) => pt.equity),
    };
  });

  if (filters.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    mapped = mapped.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.symbols.some((s) => s.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (filters.symbol?.trim() && filters.symbol !== "ALL") {
    const sym = filters.symbol.trim().toUpperCase();
    mapped = mapped.filter((p) => p.symbols.some((s) => s.toUpperCase().includes(sym)));
  }

  switch (filters.sort) {
    case "rating":
      mapped.sort((a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount);
      break;
    case "price_asc":
      mapped.sort((a, b) => a.priceIdr - b.priceIdr);
      break;
    case "price_desc":
      mapped.sort((a, b) => b.priceIdr - a.priceIdr);
      break;
    case "drawdown":
      mapped.sort((a, b) => a.maxDrawdownPct - b.maxDrawdownPct);
      break;
    case "profit":
      mapped.sort((a, b) => b.netProfitPct - a.netProfitPct);
      break;
    case "newest":
      break;
    case "popular":
    default:
      mapped.sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) ||
          b.purchaseCount - a.purchaseCount ||
          b.profitFactor - a.profitFactor
      );
      break;
  }

  return mapped;
}

export async function getProductDetailBySlug(
  slug: string
): Promise<ProductDetailView | null> {
  const p = await prisma.product.findUnique({
    where: { slug },
    include: {
      releases: {
        orderBy: { createdAt: "desc" },
      },
      reviews: {
        include: {
          user: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      orders: {
        where: { status: "PAID" },
        select: { id: true },
      },
    },
  });

  if (!p || !p.isPublished) return null;

  const latestRel = p.releases.find((r) => r.isLatest) ?? p.releases[0] ?? null;

  const reviewCount = p.reviews.length;
  const avgRating =
    reviewCount > 0
      ? Number(
          (p.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
        )
      : 0;

  const equityCurve = Array.isArray(p.equityCurve)
    ? (p.equityCurve as unknown as EquityPoint[])
    : [];
  const parameters = Array.isArray(p.parameters)
    ? (p.parameters as unknown as EaParameter[])
    : [];
  const screenshots = Array.isArray(p.screenshots)
    ? (p.screenshots as unknown as EaScreenshotSpec[])
    : [];

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    category: p.category as StrategyCategory,
    emblemCode: p.emblemCode,
    emblemAccent: p.emblemAccent,
    priceIdr: p.priceIdr,
    originalPriceIdr: p.originalPriceIdr ?? null,
    minDepositIdr: p.minDepositIdr,
    mt5MinBuild: p.mt5MinBuild,
    recommendedBrokerType: p.recommendedBrokerType,
    checkoutUrl: p.checkoutUrl ?? null,
    symbols: p.symbols,
    timeframes: p.timeframes,
    features: p.features,
    isFeatured: p.isFeatured,
    netProfitPct: p.netProfitPct,
    maxDrawdownPct: p.maxDrawdownPct,
    profitFactor: p.profitFactor,
    winRatePct: p.winRatePct,
    sharpeRatio: p.sharpeRatio,
    recoveryFactor: p.recoveryFactor,
    totalTrades: p.totalTrades,
    backtestPeriod: p.backtestPeriod,
    modelingQuality: p.modelingQuality,
    latestVersion: latestRel?.version ?? "1.0.0",
    avgRating,
    reviewCount,
    purchaseCount: p.orders.length,
    equitySparkline: equityCurve.map((pt) => pt.equity),
    equityCurve,
    parameters,
    screenshots,
    latestRelease: latestRel
      ? {
          id: latestRel.id,
          version: latestRel.version,
          originalFilename: latestRel.originalFilename,
          fileSizeBytes: latestRel.fileSizeBytes,
          sha256: latestRel.sha256,
          mt5MinBuild: latestRel.mt5MinBuild,
          changelog: latestRel.changelog,
          presetContent: latestRel.presetContent,
          createdAt: latestRel.createdAt.toISOString(),
        }
      : null,
    releaseHistory: p.releases.map((r) => ({
      id: r.id,
      version: r.version,
      originalFilename: r.originalFilename,
      fileSizeBytes: r.fileSizeBytes,
      sha256: r.sha256,
      mt5MinBuild: r.mt5MinBuild,
      changelog: r.changelog,
      createdAt: r.createdAt.toISOString(),
    })),
    reviews: p.reviews.map((rev) => ({
      id: rev.id,
      rating: rev.rating,
      title: rev.title,
      body: rev.body,
      verifiedPurchase: rev.verifiedPurchase,
      purchaseSource: rev.purchaseSource || "NexaPip",
      mt5Broker: rev.mt5Broker,
      authorName: rev.authorName ?? rev.user?.name ?? "Trader NexaPip",
      developerReply: rev.developerReply ?? null,
      developerReplyBy: rev.developerReplyBy ?? null,
      developerReplyAt: rev.developerReplyAt ? rev.developerReplyAt.toISOString() : null,
      createdAt: rev.createdAt.toISOString(),
    })),
  };
}

export async function hasUserPurchasedProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  const paidOrder = await prisma.order.findFirst({
    where: { userId, productId, status: "PAID" },
    select: { id: true },
  });
  return Boolean(paidOrder);
}
