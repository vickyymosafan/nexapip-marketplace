import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildSampleEx5Artifact, inspectEx5Binary } from "../src/domain/ex5";
import {
  calculateLifetimeOrderTotal,
  formatIdr,
  formatIdrCompact,
} from "../src/domain/pricing";
import { reviewReplySchema, reviewSchema } from "../src/shared/validation";

describe("Domain: Validasi Biner .ex5 NexaPip", () => {
  it("menerima biner .ex5 MetaTrader 5 yang valid dan menghitung SHA-256 deterministik", () => {
    const buf = buildSampleEx5Artifact({
      slug: "aurum-pulse-xauusd",
      name: "Aurum Pulse XAUUSD",
      version: "2.4.0",
      mt5MinBuild: 4260,
    });
    const res1 = inspectEx5Binary("AurumPulse_v2.4.0.ex5", buf);
    const res2 = inspectEx5Binary("AurumPulse_v2.4.0.ex5", buf);

    assert.equal(res1.valid, true);
    assert.equal(res1.detectedFormat, "EX5_COMPILED");
    assert.equal(res1.sha256.length, 64);
    assert.equal(res1.sha256, res2.sha256);
    assert.equal(res1.errors.length, 0);
  });

  it("menolak berkas MetaTrader 4 (.ex4), kode sumber (.mq5), dan sumber teks yang diganti nama", () => {
    const dummyBin = Buffer.concat([Buffer.from("EX5\0"), Buffer.alloc(128, 1)]);

    const ex4Res = inspectEx5Binary("OldRobot.ex4", dummyBin);
    assert.equal(ex4Res.valid, false);
    assert.ok(ex4Res.errors.some((e) => e.includes("MetaTrader 4")));

    const mq5Res = inspectEx5Binary("SourceCode.mq5", dummyBin);
    assert.equal(mq5Res.valid, false);
    assert.ok(mq5Res.errors.some((e) => e.includes("Kode sumber MQL5")));

    const fakeEx5 = Buffer.from(
      "//+------------------------------------------------------------------+\n#property copyright \"Test\"\nvoid OnTick() {}\n".repeat(
        3
      ),
      "utf8"
    );
    const spoofRes = inspectEx5Binary("Spoofed.ex5", fakeEx5);
    assert.equal(spoofRes.valid, false);
    assert.ok(spoofRes.errors.some((e) => e.includes("kode sumber MQL5")));
  });

  it("menolak berkas .ex5 terlalu kecil di bawah ukuran minimum", () => {
    const tiny = Buffer.from("EX5\0tiny");
    const res = inspectEx5Binary("tiny.ex5", tiny);
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes("terlalu kecil")));
  });
});

describe("Domain: Harga Tunggal Lifetime & Pemformatan Rupiah", () => {
  it("memformat nominal Rupiah utuh dan ringkas secara konsisten", () => {
    assert.equal(formatIdr(4_490_000), "Rp 4.490.000");
    assert.equal(formatIdr(1_490_000), "Rp 1.490.000");
    assert.equal(formatIdrCompact(10_000_000), "Rp 10jt");
    assert.equal(formatIdrCompact(750_000), "Rp 750rb");
  });

  it("menghitung total checkout sekali beli tanpa biaya platform", () => {
    const breakdown = calculateLifetimeOrderTotal(4_490_000);
    assert.deepEqual(breakdown, {
      subtotalIdr: 4_490_000,
      platformFeeIdr: 0,
      totalIdr: 4_490_000,
    });
  });
});

describe("Validation: Ulasan Pembeli & Balasan Developer", () => {
  it("menerima ulasan pembeli MT5 valid dan menolak isi terlalu pendek", () => {
    const ok = reviewSchema.safeParse({
      rating: 5,
      title: "Teruji akun live TMGM",
      body: "Eksekusi breakout M15 konsisten pada spread ECN tipis.",
      mt5Broker: "TMGM Live",
    });
    assert.equal(ok.success, true);

    const tooShort = reviewSchema.safeParse({
      rating: 5,
      title: "Ok",
      body: "Bagus",
    });
    assert.equal(tooShort.success, false);
  });

  it("memvalidasi panjang balasan developer", () => {
    const ok = reviewReplySchema.safeParse({
      reply: "thank u sir, preset .set sudah diperbarui pada rilis v5.10.",
    });
    assert.equal(ok.success, true);

    const empty = reviewReplySchema.safeParse({ reply: "ok" });
    assert.equal(empty.success, false);
  });
});
