import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getProductDetailBySlug,
  hasUserPurchasedProduct,
  listCatalogProducts,
} from "@/application/catalog";
import { getCurrentUser } from "@/infrastructure/auth/session";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { BrandMark } from "@/components/layout/BrandMark";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout Sekali Beli (Lifetime)",
};

export default async function CheckoutPage(props: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const sp = await props.searchParams;
  const user = await getCurrentUser();
  const nextQuery = sp.slug ? `/checkout?slug=${encodeURIComponent(sp.slug)}` : "/checkout";
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextQuery)}`);
  }

  let slug = sp.slug;
  if (!slug) {
    const all = await listCatalogProducts({ sort: "popular" });
    slug = all[0]?.slug;
  }

  const product = slug ? await getProductDetailBySlug(slug) : null;
  if (!product) {
    redirect("/market");
  }

  const alreadyOwned = await hasUserPurchasedProduct(user.id, product.id);

  return (
    <div className="bg-[#090A09]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href={`/market/${product.slug}`}
          className="nx-spring-btn inline-flex items-center gap-1.5 text-xs font-medium text-[#8E958E] transition-colors hover:text-[#C8F970]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke {product.name}
        </Link>

        <div className="mt-4 mb-6">
          <p
            data-nx-reveal="text"
            style={{ "--nx-delay": "0ms" } as CSSProperties}
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#C8F970]"
          >
            <BrandMark size={16} variant="mark" className="text-[#F4F6F4]" />
            NexaPip Checkout // Sekali Beli Lifetime
          </p>
          <h1
            data-nx-reveal="heading"
            style={{ "--nx-delay": "70ms" } as CSSProperties}
            className="mt-1 text-2xl font-extrabold tracking-tight text-[#F4F6F4] sm:text-3xl"
          >
            Selesaikan Pembelian Expert Advisor
          </h1>
        </div>

        <CheckoutClient
          product={{
            id: product.id,
            slug: product.slug,
            name: product.name,
            tagline: product.tagline,
            emblemCode: product.emblemCode,
            emblemAccent: product.emblemAccent,
            priceIdr: product.priceIdr,
            originalPriceIdr: product.originalPriceIdr,
            checkoutUrl: product.checkoutUrl,
            latestVersion: product.latestVersion,
            latestReleaseId: product.latestRelease?.id ?? null,
            hasPreset: Boolean(product.latestRelease?.presetContent),
          }}
          userEmail={user.email}
          alreadyOwned={alreadyOwned}
        />
      </div>
    </div>
  );
}
