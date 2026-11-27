import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeDiscountPct,
  computeSavingsIdr,
  formatIdr,
  getDiscountBreakdown,
} from "../../src/domain/pricing";

describe("Domain: Harga Promo & Harga Coret NexaPip", () => {
  it("menghitung persentase diskon & nominal hemat QuantGridPro v6.0 dan ScalpZone EA v5.10 secara akurat", () => {
    assert.equal(computeDiscountPct(890_000, 1_200_000), 26);
    assert.equal(computeSavingsIdr(890_000, 1_200_000), 310_000);
    assert.deepEqual(getDiscountBreakdown(890_000, 1_200_000), {
      originalPriceIdr: 1_200_000,
      priceIdr: 890_000,
      savingsIdr: 310_000,
      discountPct: 26,
    });

    assert.equal(computeDiscountPct(800_000, 1_000_000), 20);
    assert.equal(computeSavingsIdr(800_000, 1_000_000), 200_000);
    assert.deepEqual(getDiscountBreakdown(800_000, 1_000_000), {
      originalPriceIdr: 1_000_000,
      priceIdr: 800_000,
      savingsIdr: 200_000,
      discountPct: 20,
    });

    assert.equal(formatIdr(890_000), "Rp 890.000");
    assert.equal(formatIdr(1_200_000), "Rp 1.200.000");
    assert.equal(formatIdr(800_000), "Rp 800.000");
    assert.equal(formatIdr(1_000_000), "Rp 1.000.000");
  });

  it("mengembalikan null bila tidak ada harga coret atau harga coret tidak lebih tinggi", () => {
    assert.equal(computeDiscountPct(890_000, null), null);
    assert.equal(computeDiscountPct(890_000, 890_000), null);
    assert.equal(computeDiscountPct(1_000_000, 800_000), null);
    assert.equal(computeSavingsIdr(890_000, null), null);
    assert.equal(computeSavingsIdr(890_000, 890_000), null);
    assert.equal(getDiscountBreakdown(1_000_000, 800_000), null);
  });
});
