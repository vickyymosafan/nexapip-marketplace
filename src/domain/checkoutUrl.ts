/**
 * Menormalkan dan memvalidasi URL checkout eksternal marketplace (mis. link katalog Mayar myr.id).
 * Mengembalikan URL https:// yang valid atau null jika tidak valid / berpotensi skema berbahaya.
 */
export function normalizeCheckoutUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return null;
    }
    // Bersihkan akhiran query kosong seperti "/?" tanpa menghapus parameter query asli
    if (parsed.search === "" && trimmed.endsWith("?")) {
      return trimmed.slice(0, -1);
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
