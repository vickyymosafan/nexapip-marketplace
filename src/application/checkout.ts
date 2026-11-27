import crypto from "node:crypto";
import prisma from "@/infrastructure/db/prisma";
import { normalizeCheckoutUrl } from "@/domain/checkoutUrl";
import { calculateLifetimeOrderTotal } from "@/domain/pricing";
import { processMarketplacePayment } from "@/infrastructure/payments/gateway";

export interface ExecuteCheckoutInput {
  userId: string;
  userEmail: string;
  productSlug: string;
  paymentProvider: "mayar" | "midtrans" | "stripe";
  paymentMethod: "mayar_checkout" | "ewallet" | "virtual_account" | "card" | "crypto_usdt";
}

export interface ExecuteCheckoutResult {
  orderId: string;
  orderNumber: string;
  status: "PENDING" | "PAID";
  amountIdr: number;
  currency: string;
  paymentReference: string;
  paymentProvider: string;
  checkoutUrl: string | null;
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
  const safeCheckoutUrl = normalizeCheckoutUrl(product.checkoutUrl);

  // Jika sudah terverifikasi PAID sebelumnya, langsung arahkan ke Koleksi Saya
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
      status: "PAID",
      amountIdr: existingPaid.amountIdr,
      currency: existingPaid.currency,
      paymentReference: existingPaid.paymentReference ?? existingPaid.orderNumber,
      paymentProvider: existingPaid.paymentProvider,
      checkoutUrl: safeCheckoutUrl,
      productName: product.name,
      productSlug: product.slug,
      latestReleaseId: latestRel?.id ?? null,
      latestVersion: latestRel?.version ?? "1.0.0",
      hasPreset: Boolean(latestRel?.presetContent),
      alreadyOwned: true,
      message: `${product.name} sudah ada di Koleksi Saya milik Anda. Anda dapat langsung mengunduh berkas .ex5 tanpa membayar lagi.`,
    };
  }

  // Gunakan kembali pesanan PENDING yang masih aktif agar tidak menumpuk duplikat saat klik ulang
  const existingPending = await prisma.order.findFirst({
    where: {
      userId: input.userId,
      productId: product.id,
      status: "PENDING",
    },
    orderBy: { createdAt: "desc" },
  });

  if (existingPending) {
    return {
      orderId: existingPending.id,
      orderNumber: existingPending.orderNumber,
      status: "PENDING",
      amountIdr: existingPending.amountIdr,
      currency: existingPending.currency,
      paymentReference: existingPending.paymentReference ?? existingPending.orderNumber,
      paymentProvider: existingPending.paymentProvider,
      checkoutUrl: safeCheckoutUrl,
      productName: product.name,
      productSlug: product.slug,
      latestReleaseId: null,
      latestVersion: latestRel?.version ?? "1.0.0",
      hasPreset: false,
      alreadyOwned: false,
      message: `Pesanan ${existingPending.orderNumber} berstatus Menunggu Pembayaran Mayar. Selesaikan transaksi lewat link resmi Mayar untuk mengaktifkan unduhan .ex5.`,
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
    checkoutUrl: safeCheckoutUrl,
  });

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
      status: "PENDING",
      paidAt: null,
    },
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    status: "PENDING",
    amountIdr: order.amountIdr,
    currency: order.currency,
    paymentReference: payment.paymentReference,
    paymentProvider: payment.providerUsed,
    checkoutUrl: payment.redirectUrl,
    productName: product.name,
    productSlug: product.slug,
    // Jangan pernah ekspos release download ID sebelum pembayaran lunas terverifikasi
    latestReleaseId: null,
    latestVersion: latestRel?.version ?? "1.0.0",
    hasPreset: false,
    alreadyOwned: false,
    message: payment.message,
  };
}
