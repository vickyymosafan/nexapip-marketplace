import crypto from "node:crypto";
import prisma from "@/infrastructure/db/prisma";
import { calculateLifetimeOrderTotal } from "@/domain/pricing";
import { processMarketplacePayment } from "@/infrastructure/payments/gateway";

export interface ExecuteCheckoutInput {
  userId: string;
  userEmail: string;
  productSlug: string;
  paymentProvider: "midtrans" | "sandbox" | "stripe";
  paymentMethod: "ewallet" | "virtual_account" | "card" | "crypto_usdt";
}

export interface ExecuteCheckoutResult {
  orderId: string;
  orderNumber: string;
  amountIdr: number;
  currency: string;
  paymentReference: string;
  paymentProvider: string;
  productName: string;
  productSlug: string;
  latestReleaseId: string | null;
  latestVersion: string;
  hasPreset: boolean;
  alreadyOwned: boolean;
  message: string;
}

export async function executeLifetimeCheckout(
  input: ExecuteCheckoutInput
): Promise<ExecuteCheckoutResult> {
  const product = await prisma.product.findUnique({
    where: { slug: input.productSlug },
    include: {
      releases: {
        where: { isLatest: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!product || !product.isPublished) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  const latestRel = product.releases[0] ?? null;

  // Cegah pembelian ganda untuk EA yang sudah dimiliki selamanya
  const existingPaid = await prisma.order.findFirst({
    where: {
      userId: input.userId,
      productId: product.id,
      status: "PAID",
    },
    orderBy: { createdAt: "desc" },
  });

  if (existingPaid) {
    return {
      orderId: existingPaid.id,
      orderNumber: existingPaid.orderNumber,
      amountIdr: existingPaid.amountIdr,
      currency: existingPaid.currency,
      paymentReference: existingPaid.paymentReference ?? existingPaid.orderNumber,
      paymentProvider: existingPaid.paymentProvider,
      productName: product.name,
      productSlug: product.slug,
      latestReleaseId: latestRel?.id ?? null,
      latestVersion: latestRel?.version ?? "1.0.0",
      hasPreset: Boolean(latestRel?.presetContent),
      alreadyOwned: true,
      message: `${product.name} sudah ada di Koleksi Saya milik Anda. Anda dapat langsung mengunduh berkas .ex5 tanpa membayar lagi.`,
    };
  }

  const pricing = calculateLifetimeOrderTotal(product.priceIdr);
  const year = new Date().getUTCFullYear();
  const orderNumber = `NPX-${year}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const payment = await processMarketplacePayment({
    orderNumber,
    amountIdr: pricing.totalIdr,
    currency: "IDR",
    provider: input.paymentProvider,
    method: input.paymentMethod,
    buyerEmail: input.userEmail,
    productName: product.name,
  });

  if (!payment.approved) {
    throw new Error("PAYMENT_DECLINED");
  }

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: input.userId,
      productId: product.id,
      amountIdr: pricing.totalIdr,
      currency: "IDR",
      paymentProvider: payment.providerUsed,
      paymentMethod: input.paymentMethod,
      paymentReference: payment.paymentReference,
      status: "PAID",
      paidAt: new Date(),
    },
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    amountIdr: order.amountIdr,
    currency: order.currency,
    paymentReference: payment.paymentReference,
    paymentProvider: payment.providerUsed,
    productName: product.name,
    productSlug: product.slug,
    latestReleaseId: latestRel?.id ?? null,
    latestVersion: latestRel?.version ?? "1.0.0",
    hasPreset: Boolean(latestRel?.presetContent),
    alreadyOwned: false,
    message: payment.message,
  };
}
