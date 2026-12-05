import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#09090B",
};

export const metadata: Metadata = {
  title: {
    default: "BioPay KE — Turn Social DMs into Instant M-Pesa Sales",
    template: "%s | BioPay KE",
  },
  description:
    "Multi-tenant Link-in-Bio storefront and instant Safaricom M-Pesa STK Push checkout built for Kenyan Instagram, TikTok, and WhatsApp sellers.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://biopay.co.ke"
  ),
  openGraph: {
    title: "BioPay KE — Link-in-Bio to M-Pesa Storefronts",
    description:
      "Fast custom bio links with instant M-Pesa STK Push checkout and structured WhatsApp receipts for Kenyan social sellers.",
    type: "website",
    locale: "en_KE",
  },
  twitter: {
    card: "summary_large_image",
    title: "BioPay KE — Link-in-Bio to M-Pesa Storefronts",
    description:
      "Turn 'How Much?' DMs into instant M-Pesa STK Push sales.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
