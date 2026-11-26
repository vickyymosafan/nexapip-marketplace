import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getCurrentUser } from "@/infrastructure/auth/session";
import { BRAND_CONFIG } from "@/shared/brand";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  applicationName: BRAND_CONFIG.name,
  title: {
    default: `${BRAND_CONFIG.name} — Marketplace Expert Advisor MetaTrader 5 (.ex5) Indonesia`,
    template: `%s | ${BRAND_CONFIG.name}`,
  },
  description:
    "NexaPip adalah marketplace khusus jual-beli Expert Advisor MetaTrader 5 (.ex5) di Indonesia. Sekali beli untuk kepemilikan selamanya dengan pembayaran Rupiah instan via Midtrans.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: BRAND_CONFIG.logoMarkPath, type: "image/svg+xml" },
    ],
    shortcut: "/icon.svg",
    apple: BRAND_CONFIG.logoMarkPath,
  },
  openGraph: {
    title: `${BRAND_CONFIG.name} — Marketplace Expert Advisor MetaTrader 5 (.ex5)`,
    description: BRAND_CONFIG.tagline,
    siteName: BRAND_CONFIG.name,
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: BRAND_CONFIG.logoLockupPath,
        width: 280,
        height: 64,
        alt: `Logo resmi ${BRAND_CONFIG.name}`,
      },
    ],
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#090A09",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let user = null;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }

  return (
    <html lang="id" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="flex min-h-screen flex-col bg-[#090A09] font-sans text-[#F4F6F4] antialiased selection:bg-[#C8F970]/25 selection:text-[#C8F970]">
        <a
          href="#main-content"
          className="fixed top-3 left-3 z-50 -translate-y-24 rounded-md bg-[#C8F970] px-4 py-2 text-sm font-semibold text-[#090A09] transition-transform focus:translate-y-0"
        >
          Langsung ke konten utama
        </a>
        <SiteHeader user={user} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
