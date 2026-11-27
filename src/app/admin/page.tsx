import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/infrastructure/auth/session";
import { getAdminOverview } from "@/application/admin";
import { AdminStudioClient } from "@/components/admin/AdminStudioClient";
import { BrandMark } from "@/components/layout/BrandMark";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Penjual NexaPip (.EX5)",
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/admin");
  }
  if (user.role !== "ADMIN") {
    redirect("/library");
  }

  const overview = await getAdminOverview();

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
            Studio NexaPip // Manajemen Katalog &amp; Rilis .EX5
          </p>
          <h1
            data-nx-reveal="heading"
            style={{ "--nx-delay": "70ms" } as CSSProperties}
            className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#F4F6F4] sm:text-3xl"
          >
            Studio Penjual &amp; Kurasi Expert Advisor
          </h1>
          <p
            data-nx-reveal="text"
            style={{ "--nx-delay": "130ms" } as CSSProperties}
            className="mt-2 max-w-2xl text-sm text-[#8E958E]"
          >
            Terbitkan Expert Advisor MetaTrader 5 (<code className="font-mono text-[#C8F970]">.ex5</code>)
            dengan harga sekali beli, dorong rilis pembaruan versi terverifikasi SHA-256,
            dan pantau transaksi pembeli secara real-time.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AdminStudioClient data={overview} />
      </div>
    </div>
  );
}
