import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BioPay KE — Link-in-Bio to M-Pesa",
    short_name: "BioPay KE",
    description:
      "Fast Link-in-Bio storefronts with instant Safaricom M-Pesa STK Push checkout for Kenyan social sellers.",
    start_url: "/",
    display: "standalone",
    background_color: "#09090B",
    theme_color: "#09090B",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
