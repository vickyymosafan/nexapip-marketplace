import { NextResponse } from "next/server";
import prisma from "@/infrastructure/db/prisma";
import { getCurrentUser } from "@/infrastructure/auth/session";
import { readEx5Binary } from "@/infrastructure/storage/ex5Storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ releaseId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Autentikasi diperlukan untuk mengunduh berkas .ex5 milik Anda." },
      { status: 401 }
    );
  }

  const { releaseId } = await context.params;
  const release = await prisma.productRelease.findUnique({
    where: { id: releaseId },
    include: { product: { select: { id: true, slug: true } } },
  });

  if (!release) {
    return NextResponse.json({ error: "Rilis .ex5 tidak ditemukan." }, { status: 404 });
  }

  let matchedOrderId: string | null = null;

  if (user.role !== "ADMIN") {
    const paidOrder = await prisma.order.findFirst({
      where: {
        userId: user.id,
        productId: release.productId,
        status: "PAID",
      },
      orderBy: { createdAt: "desc" },
      select: { id: true },
    });

    if (!paidOrder) {
      return NextResponse.json(
        {
          error:
            "Akses ditolak: Anda belum memiliki pembelian lunas untuk Expert Advisor ini.",
        },
        { status: 403 }
      );
    }
    matchedOrderId = paidOrder.id;
  }

  let fileBuf: Buffer;
  try {
    fileBuf = await readEx5Binary(release.storageFilename);
  } catch {
    return NextResponse.json(
      { error: "Berkas biner .ex5 tidak ditemukan di penyimpanan." },
      { status: 404 }
    );
  }

  await prisma.downloadLog.create({
    data: {
      releaseId: release.id,
      userId: user.id,
      orderId: matchedOrderId,
      ipAddress: request.headers.get("x-forwarded-for") || "local",
    },
  });

  return new NextResponse(new Uint8Array(fileBuf), {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${release.originalFilename}"`,
      "Content-Length": String(fileBuf.byteLength),
      "X-EX5-SHA256": release.sha256,
      "Cache-Control": "private, no-store",
    },
  });
}
