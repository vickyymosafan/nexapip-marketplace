import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const STORAGE_ROOT = path.resolve(process.cwd(), "storage", "ex5");

async function ensureStorageDir(): Promise<void> {
  await fs.mkdir(STORAGE_ROOT, { recursive: true });
}

function assertSafeFilename(storageFilename: string): string {
  const base = path.basename(storageFilename);
  if (base !== storageFilename || !base.toLowerCase().endsWith(".ex5")) {
    throw new Error("Nama berkas penyimpanan .ex5 tidak valid.");
  }
  const fullPath = path.resolve(STORAGE_ROOT, base);
  if (!fullPath.startsWith(STORAGE_ROOT)) {
    throw new Error("Percobaan akses direktori tidak diizinkan terdeteksi.");
  }
  return fullPath;
}

export async function saveEx5Binary(
  buffer: Buffer,
  productSlug: string
): Promise<{ storageFilename: string; fileSizeBytes: number }> {
  await ensureStorageDir();
  const safeSlug = productSlug.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  const uniqueId = crypto.randomBytes(8).toString("hex");
  const storageFilename = `${safeSlug}-${Date.now()}-${uniqueId}.ex5`;
  const targetPath = assertSafeFilename(storageFilename);
  await fs.writeFile(targetPath, buffer);
  return { storageFilename, fileSizeBytes: buffer.byteLength };
}

export async function saveDeterministicSeedEx5Binary(
  buffer: Buffer,
  storageFilename: string
): Promise<{ storageFilename: string; fileSizeBytes: number }> {
  await ensureStorageDir();
  const targetPath = assertSafeFilename(storageFilename);
  await fs.writeFile(targetPath, buffer);
  return { storageFilename, fileSizeBytes: buffer.byteLength };
}

export async function readEx5Binary(storageFilename: string): Promise<Buffer> {
  const fullPath = assertSafeFilename(storageFilename);
  return fs.readFile(fullPath);
}

export async function ex5BinaryExists(storageFilename: string): Promise<boolean> {
  try {
    const fullPath = assertSafeFilename(storageFilename);
    await fs.access(fullPath);
    return true;
  } catch {
    return false;
  }
}
