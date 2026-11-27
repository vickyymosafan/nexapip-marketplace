import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { processMarketplacePayment } from "../src/infrastructure/payments/gateway";
import { checkoutSchema } from "../src/shared/validation";

describe("Payment Gateway: Mayar NexaPip (nexapip.myr.id)", () => {
  it("menginisialisasi intent pembayaran Mayar dengan URL HTTPS valid dan status pending eksternal", async () => {
    const result = await processMarketplacePayment({
      orderNumber: "NPX-2026-ABCDEF",
      amountIdr: 4_490_000,
      currency: "IDR",
      provider: "mayar",
      method: "mayar_checkout",
      buyerEmail: "trader@nexapip.id",
      productName: "QuantGridPro v6.0",
      checkoutUrl: "https://nexapip.myr.id/catalog/quantgridpro/?",
    });

    assert.equal(result.approved, false);
    assert.equal(result.requiresExternalCheckout, true);
    assert.equal(result.providerUsed, "mayar");
    assert.match(result.paymentReference, /^MYR-[A-F0-9]{8}$/);
    assert.equal(result.redirectUrl, "https://nexapip.myr.id/catalog/quantgridpro/");
  });

  it("mengembalikan redirectUrl null untuk URL tidak valid atau non-HTTPS", async () => {
    const invalidInputs = [
      null,
      "",
      "http://nexapip.myr.id/catalog/quantgridpro",
      "javascript:alert(1)",
      "not-a-valid-url",
    ];

    for (const checkoutUrl of invalidInputs) {
      const result = await processMarketplacePayment({
        orderNumber: "NPX-2026-123456",
        amountIdr: 1_490_000,
        currency: "IDR",
        provider: "mayar",
        method: "mayar_checkout",
        buyerEmail: "trader@nexapip.id",
        productName: "ScalpZone EA v5.10",
        checkoutUrl,
      });

      assert.equal(result.approved, false);
      assert.equal(result.requiresExternalCheckout, true);
      assert.equal(result.providerUsed, "mayar");
      assert.match(result.paymentReference, /^MYR-[A-F0-9]{8}$/);
      assert.equal(result.redirectUrl, null);
    }
  });
});

describe("Validation: Skema Checkout Provider Mayar", () => {
  it("menggunakan default 'mayar' saat paymentProvider tidak disertakan dan menerima 'mayar'", () => {
    const omitted = checkoutSchema.safeParse({
      productSlug: "quantgridpro-v6",
    });
    assert.equal(omitted.success, true);
    if (omitted.success) {
      assert.equal(omitted.data.paymentProvider, "mayar");
    }

    const explicit = checkoutSchema.safeParse({
      productSlug: "quantgridpro-v6",
      paymentProvider: "mayar",
    });
    assert.equal(explicit.success, true);
    if (explicit.success) {
      assert.equal(explicit.data.paymentProvider, "mayar");
    }
  });

  it("menolak provider non-Mayar seperti 'midtrans' dan 'stripe'", () => {
    const midtransRes = checkoutSchema.safeParse({
      productSlug: "quantgridpro-v6",
      paymentProvider: "midtrans",
    });
    assert.equal(midtransRes.success, false);

    const stripeRes = checkoutSchema.safeParse({
      productSlug: "quantgridpro-v6",
      paymentProvider: "stripe",
    });
    assert.equal(stripeRes.success, false);
  });
});
