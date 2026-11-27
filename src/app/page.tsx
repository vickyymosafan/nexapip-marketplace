import type { CSSProperties } from "react";
import { listCatalogProducts, listSection3IntegrityTargets } from "@/application/catalog";
import { NexaPipMarketplaceFlow } from "@/components/home/NexaPipMarketplaceFlow";
import { NexaPipCuratedStandardsSection } from "@/components/home/NexaPipCuratedStandardsSection";
import { NexaPipFeaturedCatalogSection } from "@/components/home/NexaPipFeaturedCatalogSection";
import { NexaPipDeveloperStudioSection } from "@/components/home/NexaPipDeveloperStudioSection";
import { ScrollScrubHero } from "@/components/hero/ScrollScrubHero";
import { HomeMascotDirector } from "@/components/hero/HomeMascotDirector";
import { SectionMascotDock } from "@/components/hero/SectionMascotDock";
import { BRAND_CONFIG } from "@/shared/brand";

export const dynamic = "force-dynamic";

const staggerDelay = (ms: number, nxMs: number = ms): CSSProperties =>
  ({ "--delay": `${ms}ms`, "--nx-delay": `${nxMs}ms` }) as CSSProperties;

export default async function HomePage() {
  const [allProducts, integrityTargets] = await Promise.all([
    listCatalogProducts({ sort: "popular" }),
    listSection3IntegrityTargets(),
  ]);
  const featured = allProducts.filter((p) => p.isFeatured).slice(0, 4);
  const showcase = featured.length > 0 ? featured : allProducts.slice(0, 4);

  const backtested = allProducts.filter((p) => p.totalTrades > 0);
  const avgProfitFactor =
    backtested.length > 0
      ? (
          backtested.reduce((s, p) => s + p.profitFactor, 0) / backtested.length
        ).toFixed(2)
      : null;

  return (
    <HomeMascotDirector>
      {/* 01 // Hero Intro Maskot 3D Zoom-Out -> Zoom-In + Audio Langsung */}
      <ScrollScrubHero
        productCount={allProducts.length}
        avgProfitFactor={avgProfitFactor}
        minMt5Build={BRAND_CONFIG.minMt5Build}
      />

      {/* 02 // Alur Belanja Marketplace NexaPip */}
      <section
        id="alur-belanja"
        data-mascot-section="flow"
        data-section-visible="false"
        className="nx-section-seam overflow-x-clip border-b border-[#1F231F] bg-[#0B0C0B]"
      >
        <div className="nx-scroll-section-body mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p
                data-nx-reveal="text"
                style={staggerDelay(0, 0)}
                className="nx-sec-text font-mono text-xs font-semibold uppercase tracking-wider text-[#C8F970]"
              >
                02 // Alur Belanja Tanpa Hambatan
              </p>
              <h2
                data-nx-reveal="heading"
                style={staggerDelay(90, 100)}
                className="nx-sec-text mt-1.5 text-2xl font-bold tracking-tight text-[#F4F6F4] sm:text-3xl"
              >
                Pilih Strategi, Bayar Sekali, Unduh Permanen
              </h2>
              <p
                data-nx-reveal="text"
                style={staggerDelay(180, 190)}
                className="nx-sec-text mt-2 text-sm text-[#8E958E]"
              >
                Telusuri bagaimana setiap Expert Advisor{" "}
                <code className="font-mono text-[#C8F970]">.ex5</code> dikurasi hingga
                tersimpan selamanya di Koleksi Saya.
              </p>
            </div>
            <div
              data-nx-reveal="media"
              style={{ "--nx-delay": "140ms" } as CSSProperties}
              className="self-end md:self-auto"
            >
              <SectionMascotDock
                id="flow"
                label="02 // Alur"
                className="h-28 w-24 sm:h-36 sm:w-28 md:h-40 md:w-32"
              />
            </div>
          </div>
          <NexaPipMarketplaceFlow />
        </div>
      </section>

      {/* 03 // Standar Kurasi & Integritas Biner .ex5 */}
      <NexaPipCuratedStandardsSection targets={integrityTargets} />

      {/* 04 // Katalog Expert Advisor Unggulan */}
      <NexaPipFeaturedCatalogSection
        showcase={showcase}
        totalCount={allProducts.length}
        integrityTargets={integrityTargets}
      />

      {/* 05 // Studio Penjual & Manajemen Rilis .EX5 */}
      <NexaPipDeveloperStudioSection />
    </HomeMascotDirector>
  );
}
