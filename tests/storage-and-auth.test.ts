import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";
import { hashPassword, verifyPassword } from "../src/infrastructure/auth/password";
import { checkRateLimit } from "../src/infrastructure/rateLimit";
import {
  ex5BinaryExists,
  readEx5Binary,
  saveEx5Binary,
} from "../src/infrastructure/storage/ex5Storage";
import { buildSampleEx5Artifact } from "../src/domain/ex5";

describe("Infrastructure: Password scrypt, Storage .ex5 & Rate Limit", () => {
  it("melakukan hash dan verifikasi kata sandi secara aman", async () => {
    const hash = await hashPassword("TraderNP!2026");
    assert.ok(hash.startsWith("scrypt$"));
    assert.equal(await verifyPassword("TraderNP!2026", hash), true);
    assert.equal(await verifyPassword("SalahPassword!2026", hash), false);
  });

  it("menyimpan, membaca, dan mencegah path traversal pada brankas storage/ex5", async () => {
    const sample = buildSampleEx5Artifact({
      slug: "unit-test-ea",
      name: "Unit Test EA",
      version: "1.0.0",
      mt5MinBuild: 4260,
    });
    const saved = await saveEx5Binary(sample, "unit-test-ea");
    assert.ok(saved.storageFilename.endsWith(".ex5"));
    assert.equal(await ex5BinaryExists(saved.storageFilename), true);

    const readBack = await readEx5Binary(saved.storageFilename);
    assert.equal(Buffer.compare(sample, readBack), 0);

    await assert.rejects(() => readEx5Binary("../package.json"));
    await assert.rejects(() => readEx5Binary("evil.txt"));

    // Bersihkan berkas sementara uji
    const fullPath = path.resolve(process.cwd(), "storage", "ex5", saved.storageFilename);
    await fs.unlink(fullPath);
  });

  it("membatasi frekuensi permintaan saat melampaui kuota window", () => {
    const key = `test-rl-${Date.now()}`;
    assert.equal(checkRateLimit(key, 2, 10_000).allowed, true);
    assert.equal(checkRateLimit(key, 2, 10_000).allowed, true);
    assert.equal(checkRateLimit(key, 2, 10_000).allowed, false);
  });
});
