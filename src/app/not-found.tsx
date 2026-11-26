import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";

export default function NotFound() {
  return (
    <div className="nx-grid-bg mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <BrandMark size={60} variant="badge" className="text-[#F4F6F4]" />
      <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F970]">
        404 // Halaman Tidak Ditemukan
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F4F6F4] sm:text-3xl">
        Rute Marketplace NexaPip Tidak Tersedia
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#8E958E]">
        Halaman yang Anda buka telah dipindahkan atau sudah tidak digunakan. Jelajahi
        katalog Expert Advisor MetaTrader 5 terbaru atau kembali ke beranda NexaPip.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/market"
          className="inline-flex items-center gap-2 rounded-xl bg-[#C8F970] px-5 py-2.5 text-sm font-bold text-[#090A09] transition-colors hover:bg-[#D7FB94]"
        >
          Jelajahi Katalog EA
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-[#2D332C] bg-[#161916] px-5 py-2.5 text-sm font-semibold text-[#F4F6F4] transition-colors hover:border-[#C8F970]/45"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
