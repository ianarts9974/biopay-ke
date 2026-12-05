import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StorefrontClient } from "@/components/StorefrontClient";
import { getProductsByShopId, getShopBySlug } from "@/lib/data";

export const dynamic = "force-dynamic";

interface ShopPageProps {
  params: Promise<{ shopSlug: string }>;
}

export async function generateMetadata({
  params,
}: ShopPageProps): Promise<Metadata> {
  const { shopSlug } = await params;
  const shop = await getShopBySlug(shopSlug);

  if (!shop) {
    return {
      title: "Shop Not Found",
      description: "This BioPay storefront could not be found.",
    };
  }

  const products = await getProductsByShopId(shop.id);
  const coverImage = shop.logo_url || products[0]?.image_url;

  return {
    title: `${shop.name} — Order & Pay via M-Pesa`,
    description:
      shop.tagline ||
      `Shop ${shop.name} directly on BioPay KE with instant Safaricom M-Pesa STK Push checkout.`,
    openGraph: {
      title: `${shop.name} | BioPay KE`,
      description: shop.tagline,
      type: "website",
      locale: "en_KE",
      images: coverImage
        ? [
            {
              url: coverImage,
              width: 800,
              height: 800,
              alt: shop.name,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${shop.name} | BioPay KE`,
      description: shop.tagline,
      images: coverImage ? [coverImage] : undefined,
    },
  };
}

export default async function ShopStorefrontPage({ params }: ShopPageProps) {
  const { shopSlug } = await params;
  const shop = await getShopBySlug(shopSlug);

  if (!shop) {
    notFound();
  }

  const products = await getProductsByShopId(shop.id);

  return <StorefrontClient shop={shop} initialProducts={products} />;
}
