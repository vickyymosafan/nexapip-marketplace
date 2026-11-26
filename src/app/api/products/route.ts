import { NextResponse } from "next/server";
import { listCatalogProducts } from "@/application/catalog";
import type { StrategyCategory } from "@/domain/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = (searchParams.get("category") || "ALL") as StrategyCategory | "ALL";
  const search = searchParams.get("q") || undefined;
  const symbol = searchParams.get("symbol") || undefined;
  const maxDdParam = searchParams.get("maxDrawdown");
  const maxDrawdown = maxDdParam ? Number(maxDdParam) : undefined;
  const sort = (searchParams.get("sort") || "popular") as
    | "popular"
    | "rating"
    | "newest"
    | "price_asc"
    | "price_desc"
    | "drawdown"
    | "profit";

  const products = await listCatalogProducts({
    category,
    search,
    symbol,
    maxDrawdown,
    sort,
  });

  return NextResponse.json({ products, count: products.length });
}
