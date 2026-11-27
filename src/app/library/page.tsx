import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/infrastructure/auth/session";
import { getBuyerLibrary } from "@/application/library";
import { LibraryClient } from "@/components/library/LibraryClient";
import { BrandMark } from "@/components/layout/BrandMark";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Koleksi Saya — Unduhan .EX5 Permanen",
};

export default async function LibraryPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/library");
  }

  const library = await getBuyerLibrary(user.id);

  return (
    <div className="bg-[#090A09]">
      <section className="nx-grid-bg border-b border-[#1F231F]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p
            data-nx-reveal="text"
            style={{ "--nx-delay": "0ms" } as CSSProperties}
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F970]"
          >
            <BrandMark size={16} variant="mark" className="text-[#F4F6F4]" />
            NexaPip // Kepemilikan Permanen
          </p>
          <h1
            data-nx-reveal="heading"
            style={{ "--nx-delay": "70ms" } as CSSProperties}
            className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#F4F6F4] sm:text-3xl"
          >
            Koleksi Saya
          </h1>
          <p
            data-nx-reveal="text"
            style={{ "--nx-delay": "130ms" } as CSSProperties}
            className="mt-2 max-w-2xl text-sm text-[#8E958E]"
          >
            Halo <strong className="text-[#F4F6F4]">{user.name}</strong> — seluruh Expert
            Advisor MetaTrader 5 (<code className="font-mono text-[#C8F970]">.ex5</code>)
            yang telah Anda beli tersimpan permanen di sini bersama preset{" "}
            <code className="font-mono text-[#C3C8C2]">.set</code> dan pembaruan versi
            terbaru.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <LibraryClient library={library} />
      </div>
    </div>
  );
}
