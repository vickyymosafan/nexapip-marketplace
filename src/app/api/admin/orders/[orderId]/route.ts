import { NextResponse } from "next/server";
import { requireAdmin } from "@/infrastructure/auth/session";
import { adminOrderStatusSchema } from "@/shared/validation";
import { updateOrderStatusByAdmin } from "@/application/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    await requireAdmin();
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json(
      { error: "Diperlukan otorisasi Admin Studio NexaPip." },
      { status: code }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = adminOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Status pesanan tidak valid." },
      { status: 400 }
    );
  }

  const { orderId } = await context.params;
  try {
    const updated = await updateOrderStatusByAdmin(orderId, parsed.data.status);
    return NextResponse.json({ order: updated });
  } catch (err) {
    const code = err instanceof Error ? err.message : "UPDATE_ORDER_FAILED";
    if (code === "ORDER_NOT_FOUND") {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Gagal memperbarui status pembayaran." },
      { status: 400 }
    );
  }
}
