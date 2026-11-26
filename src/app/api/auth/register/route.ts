import { NextResponse } from "next/server";
import prisma from "@/infrastructure/db/prisma";
import { hashPassword } from "@/infrastructure/auth/password";
import { createUserSession } from "@/infrastructure/auth/session";
import { checkRateLimit } from "@/infrastructure/rateLimit";
import { registerSchema } from "@/shared/validation";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`register:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan pendaftaran. Silakan coba sesaat lagi." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Input pendaftaran tidak valid.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Akun dengan alamat email ini sudah terdaftar." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: "BUYER",
    },
    select: { id: true, email: true, name: true, role: true },
  });

  await createUserSession(user.id);
  return NextResponse.json({ user }, { status: 201 });
}
