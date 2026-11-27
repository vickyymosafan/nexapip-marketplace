import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, FolderDown } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import "./hero.css";
import { MASCOT_VIDEO_SPEC } from "./scroll-scrub";

interface ScrollScrubHeroProps {
  productCount: number;
  avgProfitFactor: string | null;
  minMt5Build: number;
}

const delayStyle = (ms: number): CSSProperties =>
  ({ "--delay": `${ms}ms` }) as CSSProperties;

/**
 * Hero Section Editorial Asimetris NexaPip:
 * Dock maskot pusat ([data-mascot-dock="hero"]), sinkron dengan 190 frame animasi zoom-out -> zoom-in
 * serta audio langsung sejak awal intro tanpa tombol suara yang mengganggu.
 */
export function ScrollScrubHero({
  productCount,
  avgProfitFactor,
  minMt5Build,
}: ScrollScrubHeroProps) {
  return (
    <section
      data-mascot-section="hero"
      data-section-visible="true"
      data-hero-cue="waiting"
      className="nx-scrub-hero relative overflow-x-clip border-b border-[#1F231F] bg-[#090A09]"
    >
      <div aria-hidden="true" className="nx-hero-bg-grid nx-grid-bg" />
      <div aria-hidden="true" className="nx-hero-bg-aurora" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_32%,#090A09_90%)]"
      />

      <div className="nx-hero-scroll-bridge relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-7xl flex-col justify-between gap-2 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
        {/* Baris Atas: Tipografi Display & Telemetri Katalog Riil */}
        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-3 sm:gap-4">
            <span
              style={delayStyle(150)}
              className="nx-hero-fade-rise mt-1 shrink-0 font-mono text-xs font-medium tracking-wider text-[#C8F970]"
            >
              (01)
            </span>
            <h1 className="text-[2.15rem] font-extrabold uppercase leading-[0.88] tracking-[-0.045em] text-[#F4F6F4] sm:text-5xl lg:text-[3.6rem] xl:text-[4.6rem]">
              <span className="nx-hero-line-mask">
                <span style={delayStyle(550)} className="nx-hero-line-inner">
                  MARKETPLACE
                </span>
              </span>
              <span className="nx-hero-line-mask text-[#C3C8C2]">
                <span style={delayStyle(1350)} className="nx-hero-line-inner">
                  EXPERT ADVISOR
                </span>
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-5 border-t border-[#1F231F] pt-3 lg:flex-col lg:items-end lg:gap-3 lg:border-t-0 lg:pt-0 lg:text-right">
            <div
              style={delayStyle(2250)}
              className="nx-hero-fade-rise flex items-center gap-3"
            >
              <div className="flex items-center gap-1 font-mono text-[11px] font-bold">
                <span className="inline-flex h-5 items-center justify-center rounded-full bg-[#C8F970] px-2 text-[#090A09]">
                  EX5
                </span>
                <span className="inline-flex h-5 items-center justify-center rounded-full border border-[#2D332C] bg-[#161916] px-2 text-[#F4F6F4]">
                  LIFETIME
                </span>
                <span className="inline-flex h-5 items-center justify-center rounded-full border border-[#2D332C] bg-[#1D211D] px-2 text-[#C8F970]">
                  IDR
                </span>
              </div>
              <div className="text-left lg:text-right">
                <p className="font-mono text-xl font-bold leading-none tabular-nums tracking-tight text-[#F4F6F4] sm:text-2xl lg:text-[1.75rem]">
                  {productCount}
                </p>
                <p className="mt-0.5 text-[11px] text-[#8E958E]">
                  EA MT5 terkurasi
                </p>
              </div>
            </div>

            <div style={delayStyle(2950)} className="nx-hero-fade-rise text-right">
              <p className="font-mono text-xl font-bold leading-none tabular-nums tracking-tight text-[#C8F970] sm:text-2xl lg:text-[1.75rem]">
                {avgProfitFactor ? `PF ${avgProfitFactor}` : `MT5 ${minMt5Build}+`}
              </p>
              <p className="mt-0.5 text-[11px] text-[#8E958E]">
                {avgProfitFactor
                  ? "rata-rata tick riil 99,9%"
                  : "biner asli terkompilasi .ex5"}
              </p>
            </div>
          </div>
        </div>

        {/* Lapisan Tengah: Pita Ticker Spesifikasi Marketplace & Dock Maskot Pusat */}
        <div className="relative flex items-center justify-center lg:-my-20">
          <div
            aria-hidden="true"
            style={delayStyle(3650)}
            className="nx-hero-ticker-reveal pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2 border-y border-[#1F231F] bg-[#090A09]/75 py-2.5 backdrop-blur-[2px]"
          >
            <div className="flex items-center justify-between gap-4 overflow-hidden px-1 font-mono text-[11px] tracking-[0.14em] text-[#7E857E] uppercase">
              <div className="flex shrink-0 items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <BrandMark size={14} variant="mark" className="text-[#F4F6F4]" />
                  NEXAPIP <strong className="text-[#F4F6F4]">{productCount} EA</strong>
                </span>
                <span className="text-[#2D332C]">{"//"}</span>
                <span>
                  BUILD MT5 <strong className="text-[#C8F970]">{minMt5Build}+</strong>
                </span>
              </div>

              <div className="hidden shrink-0 items-center gap-4 md:flex">
                <span>
                  FORMAT <strong className="text-[#F4F6F4]">BINER .EX5 + .SET</strong>
                </span>
                <span className="text-[#2D332C]">{"//"}</span>
                <span>
                  MODEL <strong className="text-[#C8F970]">SEKALI BELI LIFETIME</strong>
                </span>
              </div>
            </div>

            <div className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#161916]">
              <div
                id="nx-hero-progress-bar"
                className="nx-scrub-progress-fill h-full w-full bg-[#C8F970]"
              />
            </div>
          </div>

          <div
            data-mascot-dock="hero"
            data-dock-active="true"
            className="nx-mascot-cutout pointer-events-none relative z-20 mx-auto aspect-[384/496] h-[clamp(240px,52svh,496px)] w-auto max-w-full select-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              data-mascot-poster="hero"
              src={MASCOT_VIDEO_SPEC.posterSrc}
              alt="Maskot 3D NexaPip tanpa latar belakang"
              width={MASCOT_VIDEO_SPEC.width}
              height={MASCOT_VIDEO_SPEC.height}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-contain transition-opacity duration-200"
            />
          </div>
        </div>

        {/* Baris Bawah: Narasi Marketplace, CTA Utama & Tipografi Penyeimbang */}
        <div className="relative z-30 flex flex-col-reverse gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
          <div className="max-w-md">
            <div style={delayStyle(5950)} className="nx-hero-fade-rise">
              <p className="text-sm font-medium leading-relaxed text-[#F4F6F4] sm:text-base">
                Wadah jual-beli Expert Advisor MetaTrader 5 (
                <code className="font-mono text-xs text-[#C8F970]">.ex5</code>) siap pakai
                dengan transparansi kurva ekuitas &amp; preset{" "}
                <code className="font-mono text-xs text-[#C3C8C2]">.set</code>.
              </p>
              <p className="mt-1 text-xs text-[#8E958E] sm:text-sm">
                Sekali beli untuk kepemilikan permanen dalam Rupiah via Mayar (nexapip.myr.id) QRIS
                &amp; Virtual Account.
              </p>
            </div>

            <div
              style={delayStyle(6600)}
              className="nx-hero-fade-rise mt-5 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/market"
                className="nx-spring-btn nx-btn-shine group inline-flex items-center gap-3 rounded-xl bg-[#C8F970] py-2 pr-2 pl-4 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
              >
                <span>Jelajahi Katalog EA</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#090A09] text-[#C8F970]">
                  <ArrowRight className="nx-btn-arrow h-4 w-4" aria-hidden="true" />
                </span>
              </Link>

              <Link
                href="/library"
                className="nx-spring-btn group inline-flex items-center gap-2 rounded-xl border border-[#242923] bg-[#101210]/95 px-4 py-3 text-sm font-medium text-[#F4F6F4] transition-colors hover:border-[#C8F970]/45 hover:bg-[#161916]"
              >
                <FolderDown className="h-4 w-4 text-[#C8F970]" aria-hidden="true" />
                <span>Koleksi Saya</span>
              </Link>
            </div>
          </div>

          <div
            style={delayStyle(6950)}
            className="nx-hero-fade-rise hidden shrink-0 self-end sm:block"
          >
            <a
              href="#alur-belanja"
              aria-label="Gulir ke Alur Belanja Marketplace"
              className="nx-scroll-cue nx-spring-btn inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#2C3629] bg-[#0D110D]/92 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D0D6CF] shadow-[0_0_20px_rgba(200,249,112,0.12)] transition-colors hover:border-[#C8F970]/75 hover:text-[#C8F970]"
            >
              <span>Alur Belanja</span>
              <ChevronDown className="nx-scroll-cue-icon h-3.5 w-3.5 text-[#C8F970]" aria-hidden="true" />
            </a>
          </div>

          <div className="z-10 self-end text-right select-none">
            <p
              aria-hidden="true"
              className="text-[2.15rem] font-extrabold uppercase leading-[0.88] tracking-[-0.045em] text-[#F4F6F4] sm:text-5xl lg:text-[3.6rem] xl:text-[4.6rem]"
            >
              <span className="nx-hero-line-mask">
                <span style={delayStyle(4550)} className="nx-hero-line-inner">
                  NEXAPIP
                </span>
              </span>
              <span className="nx-hero-line-mask text-[#8E958E]">
                <span style={delayStyle(5250)} className="nx-hero-line-inner">
                  LIFETIME
                </span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
