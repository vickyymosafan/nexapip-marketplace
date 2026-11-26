import crypto from "node:crypto";

export const MAX_EX5_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
export const MIN_EX5_SIZE_BYTES = 64;

export interface Ex5InspectionResult {
  valid: boolean;
  errors: string[];
  originalFilename: string;
  fileSizeBytes: number;
  sha256: string;
  detectedFormat: "EX5_COMPILED" | "EX5_PE_MODULE" | "INVALID";
}

/**
 * Validasi ketat biner khusus MetaTrader 5 (.ex5):
 * - Menolak ekstensi .ex4 (MT4), .mq4, .mq5 (kode sumber), .zip, .exe, dll.
 * - Menolak teks sumber MQL yang disamarkan dengan ekstensi .ex5.
 * - Menerima biner .ex5 hasil kompilasi MetaEditor 5 (magic header EX5/MQL5/MZ).
 */
export function inspectEx5Binary(
  filename: string,
  buffer: Buffer
): Ex5InspectionResult {
  const errors: string[] = [];
  const trimmedName = filename.trim();
  const baseName = trimmedName.split(/[\\/]/).pop() ?? "";
  const lower = baseName.toLowerCase();

  if (!baseName) {
    errors.push("Nama berkas tidak boleh kosong.");
  }

  if (lower.endsWith(".ex4") || lower.endsWith(".mq4")) {
    errors.push(
      "Berkas MetaTrader 4 (.ex4/.mq4) ditolak. NexaPip hanya menerima Expert Advisor MetaTrader 5 (.ex5)."
    );
  } else if (lower.endsWith(".mq5") || lower.endsWith(".mqh")) {
    errors.push(
      "Kode sumber MQL5 (.mq5/.mqh) ditolak. Unggah berkas biner .ex5 hasil kompilasi MetaEditor 5."
    );
  } else if (!lower.endsWith(".ex5")) {
    errors.push("Ekstensi berkas wajib .ex5 (biner terkompilasi MetaTrader 5).");
  }

  const fileSizeBytes = buffer.byteLength;
  if (fileSizeBytes < MIN_EX5_SIZE_BYTES) {
    errors.push(
      `Ukuran berkas (${fileSizeBytes} byte) terlalu kecil untuk menjadi biner .ex5 yang valid.`
    );
  } else if (fileSizeBytes > MAX_EX5_SIZE_BYTES) {
    errors.push("Ukuran berkas melampaui batas maksimal 50 MB.");
  }

  const headAscii = buffer
    .subarray(0, Math.min(256, buffer.byteLength))
    .toString("utf8");
  const looksLikeSourceCode =
    headAscii.includes("#property") ||
    headAscii.includes("OnTick()") ||
    headAscii.includes("OnInit()") ||
    headAscii.trimStart().startsWith("//+---");

  if (looksLikeSourceCode) {
    errors.push(
      "Isi berkas terdeteksi sebagai teks kode sumber MQL5 yang diganti nama, bukan biner .ex5 hasil kompilasi."
    );
  }

  const head4 = buffer.subarray(0, 4);
  const head4Ascii = head4.toString("ascii");
  let detectedFormat: Ex5InspectionResult["detectedFormat"] = "INVALID";

  if (
    head4Ascii === "EX5\0" ||
    head4Ascii === "MQL5" ||
    (head4[0] === 0x45 && head4[1] === 0x58 && head4[2] === 0x35)
  ) {
    detectedFormat = "EX5_COMPILED";
  } else if (head4[0] === 0x4d && head4[1] === 0x5a) {
    detectedFormat = "EX5_PE_MODULE";
  } else if (
    !looksLikeSourceCode &&
    buffer.subarray(0, 32).some((byte) => byte === 0x00 || byte > 0x7e)
  ) {
    detectedFormat = "EX5_COMPILED";
  } else {
    errors.push(
      "Signature biner tidak sesuai dengan format kompilasi MetaTrader 5 (.ex5)."
    );
  }

  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");

  return {
    valid: errors.length === 0,
    errors,
    originalFilename: baseName.replace(/[^a-zA-Z0-9._-]/g, "_"),
    fileSizeBytes,
    sha256,
    detectedFormat: errors.length === 0 ? detectedFormat : "INVALID",
  };
}

/**
 * Membangun artefak biner .ex5 deterministik untuk katalog seed NexaPip.
 */
export function buildSampleEx5Artifact(meta: {
  slug: string;
  name: string;
  version: string;
  mt5MinBuild: number;
}): Buffer {
  const header = Buffer.from([
    0x45, 0x58, 0x35, 0x00, // Magic "EX5\0"
    0x05, 0x00, 0x00, 0x00, // MT5 format v5
    0x40, 0x00, 0x00, 0x00, // 64-bit target flag
  ]);
  const manifest = JSON.stringify({
    platform: "MetaTrader 5",
    marketplace: "NexaPip",
    ownership: "LIFETIME",
    slug: meta.slug,
    name: meta.name,
    version: meta.version,
    mt5MinBuild: meta.mt5MinBuild,
  });
  const manifestBuf = Buffer.from(manifest, "utf8");
  const padding = Buffer.alloc(1024);
  const digest = crypto
    .createHash("sha256")
    .update(`${meta.slug}:${meta.version}:nexapip`)
    .digest();
  for (let i = 0; i < padding.length; i++) {
    padding[i] = digest[i % digest.length] ^ ((i * 31) & 0xff);
  }
  return Buffer.concat([header, manifestBuf, Buffer.from([0x00, 0x00]), padding]);
}
