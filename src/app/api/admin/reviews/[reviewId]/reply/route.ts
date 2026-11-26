import { NextResponse } from "next/server";
import prisma from "@/infrastructure/db/prisma";
import { requireAdmin } from "@/infrastructure/auth/session";
import { reviewReplySchema } from "@/shared/validation";

export async function POST(
  request: Request,
  context: { params: Promise<{ reviewId: string }> }
) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json(
      { error: "Diperlukan otorisasi Admin / Developer untuk membalas ulasan." },
      { status: code }
    );
  }

  const { reviewId } = await context.params;
  const existing = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Ulasan tidak ditemukan." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = reviewReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Balasan developer tidak valid." },
      { status: 400 }
    );
  }

  const replyAuthor = admin.name.includes("Vicky Mosafan")
    ? "M Vicky Mosafan"
    : admin.name;

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: {
      developerReply: parsed.data.reply,
      developerReplyBy: replyAuthor,
      developerReplyAt: new Date(),
    },
    select: {
      id: true,
      developerReply: true,
      developerReplyBy: true,
      developerReplyAt: true,
    },
  });

  return NextResponse.json({
    review: {
      id: updated.id,
      developerReply: updated.developerReply,
      developerReplyBy: updated.developerReplyBy,
      developerReplyAt: updated.developerReplyAt?.toISOString() ?? null,
    },
  });
}
