import { NextResponse } from "next/server";
import prisma from "@/infrastructure/db/prisma";
import { getCurrentUser } from "@/infrastructure/auth/session";

export async function GET(
  _request: Request,
  context: { params: Promise<{ releaseId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Masuk ke akun Anda terlebih dahulu untuk mengunduh berkas preset .set." },
      { status: 401 }
    );
  }

  const { releaseId } = await context.params;
  const release = await prisma.productRelease.findUnique({
    where: { id: releaseId },
    include: { product: { select: { id: true, slug: true } } },
  });

  if (!release || !release.presetContent) {
    return NextResponse.json(
      { error: "Berkas preset .set tidak tersedia untuk rilis ini." },
      { status: 404 }
    );
  }

  if (user.role !== "ADMIN") {
    const paidOrder = await prisma.order.findFirst({
      where: {
        userId: user.id,
        productId: release.productId,
        status: "PAID",
      },
      select: { id: true },
    });

    if (!paidOrder) {
      return NextResponse.json(
        {
          error:
            "Preset .set resmi hanya dapat diunduh setelah pembelian Expert Advisor lunas.",
        },
        { status: 403 }
      );
    }
  }

  const filename = `${release.product.slug}_v${release.version}.set`;
  return new NextResponse(release.presetContent, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
