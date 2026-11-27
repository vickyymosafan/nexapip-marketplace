import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeDiscountPct, formatIdr } from "../../src/domain/pricing";

describe("Domain: Harga Promo & Harga Coret NexaPip", () => {
  it("menghitung persentase diskon QuantGridPro v6.0 dan ScalpZone EA v5.10 secara akurat", () => {
    assert.equal(computeDiscountPct(890_000, 1_200_000), 26);
    assert.equal(computeDiscountPct(800_000, 1_000_000), 20);
    assert.equal(formatIdr(890_000), "Rp 890.000");
    assert.equal(formatIdr(1_200_000), "Rp 1.200.000");
    assert.equal(formatIdr(800_000), "Rp 800.000");
    assert.equal(formatIdr(1_000_000), "Rp 1.000.000");
  });

  it("mengembalikan null bila tidak ada harga coret atau harga coret tidak lebih tinggi", () => {
    assert.equal(computeDiscountPct(890_000, null), null);
    assert.equal(computeDiscountPct(890_000, 890_000), null);
    assert.equal(computeDiscountPct(1_000_000, 800_000), null);
  });
});
