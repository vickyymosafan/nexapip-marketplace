import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizeCheckoutUrl } from "../../src/domain/checkoutUrl";

describe("Domain: Validasi URL Checkout Mayar NexaPip", () => {
  it("menerima URL checkout Mayar resmi serta membersihkan akhiran query kosong '/?'", () => {
    assert.equal(
      normalizeCheckoutUrl("https://nexapip.myr.id/catalog/quantgridpro/?"),
      "https://nexapip.myr.id/catalog/quantgridpro/"
    );
    assert.equal(
      normalizeCheckoutUrl("https://nexapip.myr.id/catalog/scalpzone-ea-v510"),
      "https://nexapip.myr.id/catalog/scalpzone-ea-v510"
    );
  });

  it("menolak skema berbahaya atau URL non-HTTPS", () => {
    assert.equal(normalizeCheckoutUrl("javascript:alert(1)"), null);
    assert.equal(normalizeCheckoutUrl("http://nexapip.myr.id/catalog/quantgridpro"), null);
    assert.equal(normalizeCheckoutUrl("   "), null);
  });
});
