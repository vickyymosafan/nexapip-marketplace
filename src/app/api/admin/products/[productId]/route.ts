import { NextResponse } from "next/server";
import prisma from "@/infrastructure/db/prisma";
import { requireAdmin } from "@/infrastructure/auth/session";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ productId: string }> }
) {
  try {
    await requireAdmin();
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ error: "Diperlukan otorisasi Admin." }, { status: code });
  }

  const { productId } = await context.params;
  let body: { isPublished?: boolean; isFeatured?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const updated = await prisma.product.update({
    where: { id: productId },
    data: {
      ...(typeof body.isPublished === "boolean" ? { isPublished: body.isPublished } : {}),
      ...(typeof body.isFeatured === "boolean" ? { isFeatured: body.isFeatured } : {}),
    },
    select: { id: true, isPublished: true, isFeatured: true },
  });

  return NextResponse.json({ product: updated });
}
