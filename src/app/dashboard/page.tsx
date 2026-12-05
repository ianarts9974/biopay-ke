import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/DashboardClient";
import {
  getOrdersWithProductsByShopId,
  getProductsByShopId,
} from "@/lib/data";
import { getMerchantContext } from "@/lib/merchant-session";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const ctx = await getMerchantContext();

  if (!ctx.shop) {
    if (ctx.userId) {
      redirect("/signup?step=shop");
    }
    redirect("/login");
  }

  const [products, orders] = await Promise.all([
    getProductsByShopId(ctx.shop.id),
    getOrdersWithProductsByShopId(ctx.shop.id),
  ]);

  return (
    <DashboardClient
      initialShop={ctx.shop}
      initialProducts={products}
      initialOrders={orders}
      mode={ctx.mode}
      userEmail={ctx.userEmail}
    />
  );
}
