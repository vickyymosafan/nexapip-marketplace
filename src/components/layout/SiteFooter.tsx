import Link from "next/link";
import { BRAND_CONFIG } from "@/shared/brand";
import { BrandLogo } from "./BrandMark";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#1F231F] bg-[#090A09] text-sm text-[#8E958E]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              aria-label="Beranda NexaPip"
              className="group inline-flex items-center"
            >
              <BrandLogo size="md" badge subtitle="MT5 MARKETPLACE" />
            </Link>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#8E958E]">
              Wadah marketplace khusus Expert Advisor MetaTrader 5 (
              <code className="font-mono text-[#C8F970]">.ex5</code>) di Indonesia. Setiap
              robot tersedia dalam skema sekali beli untuk kepemilikan selamanya dengan
              verifikasi checksum SHA-256 dan preset{" "}
              <code className="font-mono text-[#C3C8C2]">.set</code> resmi.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="rounded border border-[#1F231F] bg-[#101210] px-2.5 py-1 text-[#C8F970]">
                KHUSUS MT5 (.EX5)
              </span>
              <span className="rounded border border-[#1F231F] bg-[#101210] px-2.5 py-1 text-[#C3C8C2]">
                SEKALI BELI LIFETIME
              </span>
              <span className="rounded border border-[#1F231F] bg-[#101210] px-2.5 py-1 text-[#C3C8C2]">
                MIDTRANS IDR
              </span>
            </div>
          </div>

          <div className="md:col-span-2">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F6F4]">
              Kategori EA
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/market" className="transition-colors hover:text-[#C8F970]">
                  Semua EA MT5
                </Link>
              </li>
              <li>
                <Link
                  href="/market?category=GOLD_XAUUSD"
                  className="transition-colors hover:text-[#C8F970]"
                >
                  Emas / XAUUSD
                </Link>
              </li>
              <li>
                <Link
                  href="/market?category=PROP_FIRM"
                  className="transition-colors hover:text-[#C8F970]"
                >
                  Siap Prop-Firm
                </Link>
              </li>
              <li>
                <Link
                  href="/market?category=SCALPER"
                  className="transition-colors hover:text-[#C8F970]"
                >
                  Scalper ECN
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F6F4]">
              Platform
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/library" className="transition-colors hover:text-[#C8F970]">
                  Koleksi Saya
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition-colors hover:text-[#C8F970]">
                  Studio Penjual
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-[#C8F970]">
                  Masuk Akun
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition-colors hover:text-[#C8F970]">
                  Daftar Pembeli
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F4F6F4]">
              Standar &amp; Risiko
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#8E958E]">
              Performa backtest historis tidak menjamin hasil perdagangan di masa mendatang.
              Seluruh transaksi di NexaPip menggunakan mata uang Rupiah (IDR) dengan
              pengiriman berkas <code className="font-mono text-[#C3C8C2]">.ex5</code>{" "}
              instan ke Koleksi Saya.
            </p>
            <p className="mt-2 font-mono text-xs text-[#C3C8C2]">
              {BRAND_CONFIG.supportEmail}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#1F231F] pt-6 text-xs text-[#8E958E] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {BRAND_CONFIG.name}. Marketplace Expert Advisor MT5.</p>
          <p className="font-mono text-[11px] text-[#7E857E]">
            MetaTrader 5 &amp; MQL5 adalah merek dagang MetaQuotes Ltd.
          </p>
        </div>
      </div>
    </footer>
  );
}
