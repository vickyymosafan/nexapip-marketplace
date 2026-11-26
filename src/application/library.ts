import prisma from "@/infrastructure/db/prisma";
import type { OrderStatus, StrategyCategory } from "@/domain/types";

export interface OwnedEaItem {
  orderId: string;
  orderNumber: string;
  purchasedAt: string;
  amountIdr: number;
  productId: string;
  slug: string;
  name: string;
  tagline: string;
  category: StrategyCategory;
  emblemCode: string;
  emblemAccent: string;
  symbols: string[];
  timeframes: string[];
  mt5MinBuild: number;
  latestRelease: {
    id: string;
    version: string;
    originalFilename: string;
    fileSizeBytes: number;
    sha256: string;
    mt5MinBuild: number;
    changelog: string;
    hasPreset: boolean;
    createdAt: string;
  } | null;
  releaseHistory: {
    id: string;
    version: string;
    originalFilename: string;
    fileSizeBytes: number;
    sha256: string;
    changelog: string;
    createdAt: string;
  }[];
}

export interface BuyerOrderReceipt {
  id: string;
  orderNumber: string;
  productName: string;
  productSlug: string;
  amountIdr: number;
  currency: string;
  paymentProvider: string;
  paymentMethod: string;
  paymentReference: string | null;
  status: OrderStatus;
  createdAt: string;
}

export interface BuyerLibraryPayload {
  summary: {
    ownedCount: number;
    totalSpentIdr: number;
    downloadCount: number;
  };
  ownedProducts: OwnedEaItem[];
  orders: BuyerOrderReceipt[];
}

export async function getBuyerLibrary(userId: string): Promise<BuyerLibraryPayload> {
  const [orders, downloadCount] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            releases: {
              orderBy: { createdAt: "desc" },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.downloadLog.count({
      where: { userId },
    }),
  ]);

  const seenProducts = new Set<string>();
  const ownedProducts: OwnedEaItem[] = [];
  let totalSpentIdr = 0;

  for (const ord of orders) {
    if (ord.status !== "PAID") continue;
    totalSpentIdr += ord.amountIdr;

    if (seenProducts.has(ord.productId)) continue;
    seenProducts.add(ord.productId);

    const p = ord.product;
    const latestRel = p.releases.find((r) => r.isLatest) ?? p.releases[0] ?? null;

    ownedProducts.push({
      orderId: ord.id,
      orderNumber: ord.orderNumber,
      purchasedAt: (ord.paidAt ?? ord.createdAt).toISOString(),
      amountIdr: ord.amountIdr,
      productId: p.id,
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      category: p.category as StrategyCategory,
      emblemCode: p.emblemCode,
      emblemAccent: p.emblemAccent,
      symbols: p.symbols,
      timeframes: p.timeframes,
      mt5MinBuild: p.mt5MinBuild,
      latestRelease: latestRel
        ? {
            id: latestRel.id,
            version: latestRel.version,
            originalFilename: latestRel.originalFilename,
            fileSizeBytes: latestRel.fileSizeBytes,
            sha256: latestRel.sha256,
            mt5MinBuild: latestRel.mt5MinBuild,
            changelog: latestRel.changelog,
            hasPreset: Boolean(latestRel.presetContent),
            createdAt: latestRel.createdAt.toISOString(),
          }
        : null,
      releaseHistory: p.releases.map((r) => ({
        id: r.id,
        version: r.version,
        originalFilename: r.originalFilename,
        fileSizeBytes: r.fileSizeBytes,
        sha256: r.sha256,
        changelog: r.changelog,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  }

  return {
    summary: {
      ownedCount: ownedProducts.length,
      totalSpentIdr,
      downloadCount,
    },
    ownedProducts,
    orders: orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      productName: o.product.name,
      productSlug: o.product.slug,
      amountIdr: o.amountIdr,
      currency: o.currency,
      paymentProvider: o.paymentProvider,
      paymentMethod: o.paymentMethod,
      paymentReference: o.paymentReference,
      status: o.status as OrderStatus,
      createdAt: o.createdAt.toISOString(),
    })),
  };
}
