import { NextResponse } from "next/server";
import prisma from "@/infrastructure/db/prisma";
import { requireUser } from "@/infrastructure/auth/session";
import { checkRateLimit } from "@/infrastructure/rateLimit";
import { reviewSchema } from "@/shared/validation";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk menulis ulasan trader." },
      { status: 401 }
    );
  }

  const { slug } = await context.params;
  const rl = checkRateLimit(`review:${user.id}:${slug}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan pengiriman ulasan. Coba lagi sebentar." },
      { status: 429 }
    );
  }

  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product || !product.isPublished) {
    return NextResponse.json(
      { error: "Expert Advisor tidak ditemukan." },
      { status: 404 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Isian ulasan tidak valid." },
      { status: 400 }
    );
  }

  const hasPurchased = await prisma.order.findFirst({
    where: { userId: user.id, productId: product.id, status: "PAID" },
    select: { id: true },
  });

  const review = await prisma.review.upsert({
    where: {
      productId_userId: {
        productId: product.id,
        userId: user.id,
      },
    },
    update: {
      rating: parsed.data.rating,
      title: parsed.data.title,
      body: parsed.data.body,
      mt5Broker: parsed.data.mt5Broker || null,
      verifiedPurchase: Boolean(hasPurchased),
      purchaseSource: "NexaPip",
    },
    create: {
      productId: product.id,
      userId: user.id,
      rating: parsed.data.rating,
      title: parsed.data.title,
      body: parsed.data.body,
      mt5Broker: parsed.data.mt5Broker || null,
      verifiedPurchase: Boolean(hasPurchased),
      purchaseSource: "NexaPip",
    },
  });

  return NextResponse.json({ review }, { status: 201 });
}
