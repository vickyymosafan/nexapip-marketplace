import type { CSSProperties } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { listCatalogProducts, listSection3IntegrityTargets } from "@/application/catalog";
import { NexaPipMarketplaceFlow } from "@/components/home/NexaPipMarketplaceFlow";
import { NexaPipCuratedStandardsSection } from "@/components/home/NexaPipCuratedStandardsSection";
import { NexaPipFeaturedCatalogSection } from "@/components/home/NexaPipFeaturedCatalogSection";
import { ScrollScrubHero } from "@/components/hero/ScrollScrubHero";
import { HomeMascotDirector } from "@/components/hero/HomeMascotDirector";
import { SectionMascotDock } from "@/components/hero/SectionMascotDock";
import { BrandMark } from "@/components/layout/BrandMark";
import { BRAND_CONFIG } from "@/shared/brand";

export const dynamic = "force-dynamic";

const staggerDelay = (ms: number): CSSProperties =>
  ({ "--delay": `${ms}ms` }) as CSSProperties;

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
        data-mascot-section="flow"
        data-section-visible="false"
        className="border-b border-[#1F231F] bg-[#0B0C0B]"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p
                style={staggerDelay(0)}
                className="nx-sec-text font-mono text-xs font-semibold uppercase tracking-wider text-[#C8F970]"
              >
                02 // Alur Belanja Tanpa Hambatan
              </p>
              <h2
                style={staggerDelay(90)}
                className="nx-sec-text mt-1.5 text-2xl font-bold tracking-tight text-[#F4F6F4] sm:text-3xl"
              >
                Pilih Strategi, Bayar Sekali, Unduh Permanen
              </h2>
              <p
                style={staggerDelay(180)}
                className="nx-sec-text mt-2 text-sm text-[#8E958E]"
              >
                Telusuri bagaimana setiap Expert Advisor{" "}
                <code className="font-mono text-[#C8F970]">.ex5</code> dikurasi hingga
                tersimpan selamanya di Koleksi Saya.
              </p>
            </div>
            <SectionMascotDock
              id="flow"
              label="02 // Alur"
              className="h-28 w-24 self-end sm:h-36 sm:w-28 md:h-40 md:w-32 md:self-auto"
            />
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
      <section
        data-mascot-section="studio"
        data-section-visible="false"
        className="bg-[#090A09]"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="group relative overflow-hidden rounded-3xl border border-[#1F231F] bg-[radial-gradient(ellipse_at_top_right,#151C12,#0C0E0C_60%,#090A09_100%)]">
            <div className="grid grid-cols-1 items-center gap-6 p-6 sm:p-10 lg:grid-cols-12 lg:gap-4">
              <div className="relative z-10 lg:col-span-5">
                <span
                  style={staggerDelay(0)}
                  className="nx-sec-text inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#C8F970]"
                >
                  <BrandMark size={16} variant="mark" className="text-[#F4F6F4]" />
                  05 // Studio Penjual NexaPip
                </span>
                <h2
                  style={staggerDelay(90)}
                  className="nx-sec-text mt-2 text-2xl font-bold tracking-tight text-[#F4F6F4] sm:text-[1.6rem]"
                >
                  Terbitkan &amp; Kelola Rilis .EX5 dalam Satu Meja Kerja
                </h2>

                <p
                  style={staggerDelay(170)}
                  className="nx-sec-text mt-3 text-sm leading-relaxed text-[#C3C8C2]"
                >
                  Gunakan Studio NexaPip untuk mengunggah berkas{" "}
                  <code className="font-mono text-[#C8F970]">.ex5</code> terkompilasi,
                  menetapkan harga jual permanen dalam Rupiah, mendorong pembaruan versi
                  dengan verifikasi SHA-256 otomatis, dan memantau riwayat transaksi.
                </p>

                <ul
                  style={staggerDelay(230)}
                  className="nx-sec-text mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#C3C8C2]"
                >
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
                    Harga Tunggal Lifetime IDR
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
                    Validasi Ketat .ex5 (Tolak .ex4)
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
                    Distribusi Update Otomatis ke Pembeli
                  </li>
                </ul>

                <div
                  style={staggerDelay(290)}
                  className="nx-sec-text mt-6 flex flex-wrap items-center gap-3"
                >
                  <Link
                    href="/admin"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C8F970] px-5 py-3 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
                  >
                    Buka Studio NexaPip
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/market"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2D332C] bg-[#161916] px-5 py-3 text-sm font-semibold text-[#F4F6F4] transition-colors hover:border-[#C8F970]/45"
                  >
                    Jelajahi Katalog EA
                  </Link>
                </div>
              </div>

              <div className="flex justify-center lg:col-span-2 lg:self-end lg:pb-1">
                <SectionMascotDock
                  id="studio"
                  label="05 // Studio"
                  className="h-32 w-28 sm:h-40 sm:w-32 lg:h-40 lg:w-32"
                />
              </div>

              <div className="nx-visual-stage relative flex items-center justify-center lg:col-span-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle_at_55%_50%,rgba(200,249,112,0.16),transparent_68%)] blur-2xl"
                />
                <div className="nx-visual-float relative w-full max-w-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/media/section-5-studio.v1.webp"
                    alt="Antarmuka unggah berkas biner .ex5 Studio Penjual NexaPip"
                    width={1024}
                    height={571}
                    loading="eager"
                    decoding="sync"
                    className="nx-visual-feather-studio h-auto w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </HomeMascotDirector>
  );
}
