import type { MetadataRoute } from "next";
import { BRAND_CONFIG } from "@/shared/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND_CONFIG.name} — Marketplace Expert Advisor MT5`,
    short_name: BRAND_CONFIG.shortName,
    description: BRAND_CONFIG.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#090A09",
    theme_color: "#090A09",
    icons: [
      {
        src: "/brand/nexapip-mark.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
