import type { Metadata } from "next";
import { AuthFormClient } from "@/components/auth/AuthFormClient";

export const metadata: Metadata = {
  title: "Buat Akun Pembeli",
};

export default async function RegisterPage(props: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await props.searchParams;
  return (
    <section className="nx-grid-bg flex min-h-[calc(100svh-12rem)] items-center justify-center overflow-x-clip bg-[#090A09] px-4 py-12">
      <div className="nx-section-exit-bridge flex w-full justify-center">
        <AuthFormClient mode="register" nextPath={sp.next} />
      </div>
    </section>
  );
}
