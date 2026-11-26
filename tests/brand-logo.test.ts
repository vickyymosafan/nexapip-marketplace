import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { NEXAPIP_MARK_PATHS } from "../src/components/layout/BrandMark";
import { BRAND_CONFIG } from "../src/shared/brand";

const ROOT = process.cwd();

describe("Brand: Sistem Logo Resmi NexaPip (Single Source of Truth)", () => {
  it("menyelaraskan jalur vektor kanonik pada icon.svg, nexapip-mark.svg, dan nexapip-logo.svg", () => {
    const assets = [
      path.join(ROOT, "src", "app", "icon.svg"),
      path.join(ROOT, "public", "brand", "nexapip-mark.svg"),
      path.join(ROOT, "public", "brand", "nexapip-logo.svg"),
    ];

    for (const filePath of assets) {
      assert.equal(fs.existsSync(filePath), true, `Berkas logo wajib ada: ${filePath}`);
      const svg = fs.readFileSync(filePath, "utf8");
      assert.ok(svg.includes(NEXAPIP_MARK_PATHS.leftBlade), `${filePath} harus memakai jalur leftBlade kanonik`);
      assert.ok(svg.includes(NEXAPIP_MARK_PATHS.rightBlade), `${filePath} harus memakai jalur rightBlade kanonik`);
      assert.ok(svg.includes(NEXAPIP_MARK_PATHS.peakFacet), `${filePath} harus memakai jalur peakFacet kanonik`);
      assert.ok(svg.includes("#C8F970"), `${filePath} harus memakai aksen chartreuse-lime resmi`);
    }
  });

  it("memastikan path brand di BRAND_CONFIG merujuk aset publik yang tersedia", () => {
    assert.equal(BRAND_CONFIG.logoMarkPath, "/brand/nexapip-mark.svg");
    assert.equal(BRAND_CONFIG.logoLockupPath, "/brand/nexapip-logo.svg");
    assert.equal(
      fs.existsSync(path.join(ROOT, "public", BRAND_CONFIG.logoMarkPath)),
      true
    );
    assert.equal(
      fs.existsSync(path.join(ROOT, "public", BRAND_CONFIG.logoLockupPath)),
      true
    );
  });
});
