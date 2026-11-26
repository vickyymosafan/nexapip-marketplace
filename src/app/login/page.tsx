import type { Metadata } from "next";
import { AuthFormClient } from "@/components/auth/AuthFormClient";

export const metadata: Metadata = {
  title: "Masuk Akun",
};

export default async function LoginPage(props: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await props.searchParams;
  return (
    <div className="nx-grid-bg flex min-h-[calc(100svh-12rem)] items-center justify-center bg-[#090A09] px-4 py-12">
      <AuthFormClient mode="login" nextPath={sp.next} />
    </div>
  );
}
