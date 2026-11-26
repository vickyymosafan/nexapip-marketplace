import { NextResponse } from "next/server";
import { requireAdmin } from "@/infrastructure/auth/session";
import { adminReleaseSchema } from "@/shared/validation";
import { publishNewEx5Release } from "@/application/admin";

export async function POST(
  request: Request,
  context: { params: Promise<{ productId: string }> }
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

  const { productId } = await context.params;
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Payload multipart/form-data diperlukan." },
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

  const parsed = adminReleaseSchema.safeParse({
    version: String(formData.get("version") || ""),
    mt5MinBuild: Number(formData.get("mt5MinBuild") || 4260),
    changelog: String(formData.get("changelog") || ""),
    presetContent: formData.get("presetContent")
      ? String(formData.get("presetContent"))
      : undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Metadata rilis tidak valid." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await ex5File.arrayBuffer());

  try {
    const result = await publishNewEx5Release({
      productId,
      version: parsed.data.version,
      mt5MinBuild: parsed.data.mt5MinBuild,
      changelog: parsed.data.changelog,
      presetContent: parsed.data.presetContent,
      file: { name: ex5File.name, buffer },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "RELEASE_FAILED";
    if (msg === "PRODUCT_NOT_FOUND") {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }
    if (msg.startsWith("EX5_INVALID:")) {
      return NextResponse.json(
        { error: msg.replace("EX5_INVALID: ", "") },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Gagal menerbitkan pembaruan biner .ex5." },
      { status: 500 }
    );
  }
}
