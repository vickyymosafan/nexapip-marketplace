import { NextResponse } from "next/server";
import { requireAdmin } from "@/infrastructure/auth/session";
import { adminProductSchema } from "@/shared/validation";
import { createOwnedEx5Product } from "@/application/admin";

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json(
      { error: "Diperlukan otorisasi Admin Studio NexaPip." },
      { status: code }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Payload multipart/form-data wajib digunakan untuk unggah .ex5." },
      { status: 400 }
    );
  }

  const ex5File = formData.get("ex5File");
  if (!(ex5File instanceof File) || ex5File.size === 0) {
    return NextResponse.json(
      { error: "Berkas biner MetaTrader 5 (.ex5) wajib diunggah." },
      { status: 400 }
    );
  }

  const rawPayload = {
    name: String(formData.get("name") || ""),
    slug: String(formData.get("slug") || ""),
    tagline: String(formData.get("tagline") || ""),
    description: String(formData.get("description") || ""),
    category: String(formData.get("category") || "GOLD_XAUUSD"),
    emblemCode: String(formData.get("emblemCode") || "NP5"),
    emblemAccent: String(formData.get("emblemAccent") || "emerald"),
    priceIdr: Number(formData.get("priceIdr") || 0),
    minDepositIdr: Number(formData.get("minDepositIdr") || 5_000_000),
    mt5MinBuild: Number(formData.get("mt5MinBuild") || 4260),
    recommendedBrokerType: String(
      formData.get("recommendedBrokerType") || "Raw ECN / Spread Rendah"
    ),
    checkoutUrl: formData.get("checkoutUrl")
      ? String(formData.get("checkoutUrl"))
      : undefined,
    symbols: String(formData.get("symbols") || "XAUUSD"),
    timeframes: String(formData.get("timeframes") || "M15, H1"),
    version: String(formData.get("version") || "1.0.0"),
    changelog: String(
      formData.get("changelog") || "Rilis perdana MetaTrader 5 (.ex5)."
    ),
    presetContent: formData.get("presetContent")
      ? String(formData.get("presetContent"))
      : undefined,
    netProfitPct: Number(formData.get("netProfitPct") || 165),
    maxDrawdownPct: Number(formData.get("maxDrawdownPct") || 6.5),
    profitFactor: Number(formData.get("profitFactor") || 2.25),
    winRatePct: Number(formData.get("winRatePct") || 68),
    sharpeRatio: Number(formData.get("sharpeRatio") || 2.6),
    recoveryFactor: Number(formData.get("recoveryFactor") || 6.2),
    totalTrades: Number(formData.get("totalTrades") || 850),
    backtestPeriod: String(formData.get("backtestPeriod") || "2021.01 - 2026.06"),
    isFeatured: formData.get("isFeatured") === "true",
  };

  const parsed = adminProductSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Data produk Expert Advisor tidak valid.",
      },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await ex5File.arrayBuffer());

  try {
    const result = await createOwnedEx5Product({
      name: parsed.data.name,
      slug: parsed.data.slug,
      tagline: parsed.data.tagline,
      description: parsed.data.description,
      category: parsed.data.category,
      emblemCode: parsed.data.emblemCode,
      emblemAccent: parsed.data.emblemAccent,
      priceIdr: parsed.data.priceIdr,
      minDepositIdr: parsed.data.minDepositIdr,
      mt5MinBuild: parsed.data.mt5MinBuild,
      recommendedBrokerType: parsed.data.recommendedBrokerType,
      checkoutUrl: parsed.data.checkoutUrl,
      symbols: parsed.data.symbols
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean),
      timeframes: parsed.data.timeframes
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean),
      version: parsed.data.version,
      changelog: parsed.data.changelog,
      presetContent: parsed.data.presetContent,
      netProfitPct: parsed.data.netProfitPct,
      maxDrawdownPct: parsed.data.maxDrawdownPct,
      profitFactor: parsed.data.profitFactor,
      winRatePct: parsed.data.winRatePct,
      sharpeRatio: parsed.data.sharpeRatio,
      recoveryFactor: parsed.data.recoveryFactor,
      totalTrades: parsed.data.totalTrades,
      backtestPeriod: parsed.data.backtestPeriod,
      isFeatured: parsed.data.isFeatured,
      ex5File: { name: ex5File.name, buffer },
    });

    return NextResponse.json(
      {
        product: result.product,
        inspection: result.inspection,
      },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "PUBLISH_FAILED";
    if (msg === "SLUG_ALREADY_EXISTS") {
      return NextResponse.json(
        { error: "Slug produk sudah digunakan. Gunakan slug unik lainnya." },
        { status: 409 }
      );
    }
    if (msg.startsWith("EX5_INVALID:")) {
      return NextResponse.json(
        { error: msg.replace("EX5_INVALID: ", "") },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Gagal menerbitkan Expert Advisor .ex5." },
      { status: 500 }
    );
  }
}
