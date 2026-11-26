import { NextResponse } from "next/server";
import { requireUser } from "@/infrastructure/auth/session";
import { checkRateLimit } from "@/infrastructure/rateLimit";
import { checkoutSchema } from "@/shared/validation";
import { executeLifetimeCheckout } from "@/application/checkout";

export async function POST(request: Request) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json(
      { error: "Silakan masuk ke akun Anda terlebih dahulu untuk melanjutkan checkout." },
      { status: 401 }
    );
  }

  const rl = checkRateLimit(`checkout:${user.id}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan checkout. Silakan tunggu beberapa saat." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Input checkout tidak valid." },
      { status: 400 }
    );
  }

  try {
    const result = await executeLifetimeCheckout({
      userId: user.id,
      userEmail: user.email,
      productSlug: parsed.data.productSlug,
      paymentProvider: parsed.data.paymentProvider,
      paymentMethod: parsed.data.paymentMethod,
    });
    return NextResponse.json(result, { status: result.alreadyOwned ? 200 : 201 });
  } catch (err) {
    const code = err instanceof Error ? err.message : "CHECKOUT_FAILED";
    if (code === "PRODUCT_NOT_FOUND") {
      return NextResponse.json(
        { error: "Expert Advisor tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Pembayaran tidak dapat diselesaikan." },
      { status: 400 }
    );
  }
}
