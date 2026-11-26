import { NextResponse } from "next/server";
import { getProductDetailBySlug } from "@/application/catalog";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = await getProductDetailBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: "Expert Advisor tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ product });
}
