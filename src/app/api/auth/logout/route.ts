import { NextResponse } from "next/server";
import { destroyCurrentSession } from "@/infrastructure/auth/session";

export async function POST() {
  await destroyCurrentSession();
  return NextResponse.json({ ok: true });
}
