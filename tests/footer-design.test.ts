import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();

function readSource(...segments: string[]): string {
  const fullPath = path.join(ROOT, ...segments);
  assert.equal(fs.existsSync(fullPath), true, `Berkas sumber harus ada: ${fullPath}`);
  return fs.readFileSync(fullPath, "utf8");
}

describe("Footer: Desain Neon Fintech NexaPip, Kontrak Identitas, dan Anchor Beranda", () => {
  it("memuat seluruh elemen identitas, 4 kolom navigasi, trust bar, dan kelas neon di SiteFooter.tsx", () => {
    const footerSource = readSource("src", "components", "layout", "SiteFooter.tsx");

    // Pure Server Component tanpa "use client"
    assert.equal(
      footerSource.includes('"use client"') || footerSource.includes("'use client'"),
      false,
      "SiteFooter harus tetap menjadi Next.js Server Component murni"
    );

    // Kelas neon arsitektural
    for (const className of [
      "nx-footer-neon-shell",
      "nx-footer-main-frame",
      "nx-footer-trust-bar",
    ]) {
      assert.ok(
        footerSource.includes(className),
        `SiteFooter.tsx wajib menggunakan kelas CSS ${className}`
      );
    }

    // Identitas brand, pembayaran, lencana keamanan, dan 4 item trust bar
    for (const token of [
      "MAYAR IDR",
      "100% Aman",
      "Secure Platform",
      "Fast Access",
      "MetaTrader",
      "Trusted Marketplace",
      "Build. Trade. Grow.",
    ]) {
      assert.ok(
        footerSource.includes(token),
        `SiteFooter.tsx wajib menyertakan label "${token}"`
      );
    }

    // 4 judul kolom navigasi
    for (const columnTitle of [
      "Produk",
      "Marketplace",
      "Dukungan",
      "Legal & Keamanan",
    ]) {
      assert.ok(
        footerSource.includes(`"${columnTitle}"`),
        `SiteFooter.tsx wajib memuat kolom navigasi "${columnTitle}"`
      );
    }
  });

  it("bebas dari sisa merek referensi, gateway lama, maupun tautan mati href='#'", () => {
    const footerSource = readSource("src", "components", "layout", "SiteFooter.tsx");
    const cssSource = readSource("src", "styles", "globals.css");

    for (const forbidden of ["MT5Forge", "MIDTRANS", 'href="#"', "href='#'"]) {
      assert.equal(
        footerSource.includes(forbidden),
        false,
        `SiteFooter.tsx tidak boleh mengandung "${forbidden}"`
      );
    }

    // Pastikan gaya neon footer & dukungan forced-colors terpasang di globals.css
    for (const cssRule of [
      ".nx-footer-neon-shell",
      ".nx-footer-main-frame",
      ".nx-footer-trust-bar",
      ".nx-footer-social-btn",
      ".nx-footer-safe-badge",
      "@media (forced-colors: active)",
    ]) {
      assert.ok(
        cssSource.includes(cssRule),
        `globals.css wajib mendefinisikan ${cssRule}`
      );
    }
  });

  it("menyediakan seluruh 4 anchor ID tujuan footer pada section beranda terkait", () => {
    const anchorTargets: Array<{
      id: string;
      segments: string[];
    }> = [
      { id: "alur-belanja", segments: ["src", "app", "page.tsx"] },
      {
        id: "standar-ex5",
        segments: ["src", "components", "home", "NexaPipCuratedStandardsSection.tsx"],
      },
      {
        id: "katalog-unggulan",
        segments: ["src", "components", "home", "NexaPipFeaturedCatalogSection.tsx"],
      },
      {
        id: "studio-penjual",
        segments: ["src", "components", "home", "NexaPipDeveloperStudioSection.tsx"],
      },
    ];

    for (const target of anchorTargets) {
      const source = readSource(...target.segments);
      assert.ok(
        source.includes(`id="${target.id}"`),
        `${target.segments.join("/")} wajib memiliki anchor id="${target.id}"`
      );
    }
  });
});
