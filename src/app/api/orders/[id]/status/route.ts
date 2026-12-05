import { NextResponse } from "next/server";
import { isDarajaDemoMode } from "@/lib/daraja";
import { generateMpesaReceipt, getDemoStore } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase";
import { createAdminSupabaseClient } from "@/lib/supabase-server";

const DEMO_SETTLE_MS = 3500;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const admin = isSupabaseConfigured() ? createAdminSupabaseClient() : null;

    if (admin) {
      const { data: order, error } = await admin
        .from("orders")
        .select(
          "id, order_code, product_id, quantity, amount_kes, status, mpesa_receipt, checkout_request_id, created_at, customer_name, delivery_zone, delivery_notes"
        )
        .eq("id", id)
        .maybeSingle();

      if (error || !order) {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }

      // If in demo mode and simulated STK Push has reached 3.5s, settle automatically
      if (
        order.status === "pending" &&
        isDarajaDemoMode() &&
        order.checkout_request_id?.startsWith("demo_CO_")
      ) {
        const elapsed = Date.now() - new Date(order.created_at).getTime();
        if (elapsed >= DEMO_SETTLE_MS) {
          const receipt = generateMpesaReceipt();
          const { data: updated } = await admin
            .from("orders")
            .update({ status: "paid", mpesa_receipt: receipt })
            .eq("id", order.id)
            .eq("status", "pending")
            .select(
              "id, order_code, amount_kes, status, mpesa_receipt, customer_name, delivery_zone, delivery_notes"
            )
            .maybeSingle();

          if (updated) {
            await admin.rpc("decrement_product_stock", {
              p_product_id: order.product_id,
              p_qty: order.quantity,
            });
            return NextResponse.json(updated);
          }
        }
      }

      return NextResponse.json({
        id: order.id,
        order_code: order.order_code,
        amount_kes: order.amount_kes,
        status: order.status,
        mpesa_receipt: order.mpesa_receipt,
        customer_name: order.customer_name,
        delivery_zone: order.delivery_zone,
        delivery_notes: order.delivery_notes,
      });
    }

    // Demo store fallback
    const demoStore = getDemoStore();
    const order = demoStore.orders.find((o) => o.id === id);

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.status === "pending") {
      const elapsed = Date.now() - new Date(order.created_at).getTime();
      if (elapsed >= DEMO_SETTLE_MS) {
        order.status = "paid";
        order.mpesa_receipt = generateMpesaReceipt();
        const product = demoStore.products.find(
          (p) => p.id === order.product_id
        );
        if (product) {
          product.stock_count = Math.max(0, product.stock_count - order.quantity);
          if (product.stock_count === 0) {
            product.in_stock = false;
          }
        }
      }
    }

    return NextResponse.json({
      id: order.id,
      order_code: order.order_code,
      amount_kes: order.amount_kes,
      status: order.status,
      mpesa_receipt: order.mpesa_receipt,
      customer_name: order.customer_name,
      delivery_zone: order.delivery_zone,
      delivery_notes: order.delivery_notes,
    });
  } catch (err) {
    console.error("Order status check error:", err);
    return NextResponse.json(
      { error: "Unable to verify order status." },
      { status: 500 }
    );
  }
}
