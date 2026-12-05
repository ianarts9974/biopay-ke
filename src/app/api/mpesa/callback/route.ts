import { NextResponse } from "next/server";
import { getDemoStore } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase";
import { createAdminSupabaseClient } from "@/lib/supabase-server";

interface CallbackMetadataItem {
  Name: string;
  Value?: string | number;
}

interface DarajaCallbackBody {
  Body?: {
    stkCallback?: {
      MerchantRequestID?: string;
      CheckoutRequestID?: string;
      ResultCode?: number;
      ResultDesc?: string;
      CallbackMetadata?: {
        Item?: CallbackMetadataItem[];
      };
    };
  };
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as DarajaCallbackBody;
    const callback = payload?.Body?.stkCallback;

    if (!callback?.CheckoutRequestID) {
      return NextResponse.json(
        { ResultCode: 1, ResultDesc: "Missing CheckoutRequestID" },
        { status: 400 }
      );
    }

    const checkoutRequestId = callback.CheckoutRequestID;
    const isSuccess = callback.ResultCode === 0;

    const receiptItem = callback.CallbackMetadata?.Item?.find(
      (item) => item.Name === "MpesaReceiptNumber"
    );
    const mpesaReceipt = receiptItem?.Value ? String(receiptItem.Value) : null;

    const admin = isSupabaseConfigured() ? createAdminSupabaseClient() : null;

    if (admin) {
      const { data: existingOrder } = await admin
        .from("orders")
        .select("id, product_id, quantity, status")
        .eq("checkout_request_id", checkoutRequestId)
        .maybeSingle();

      if (existingOrder && existingOrder.status === "pending") {
        await admin
          .from("orders")
          .update({
            status: isSuccess ? "paid" : "failed",
            mpesa_receipt: isSuccess ? mpesaReceipt : null,
          })
          .eq("id", existingOrder.id);

        if (isSuccess) {
          await admin.rpc("decrement_product_stock", {
            p_product_id: existingOrder.product_id,
            p_qty: existingOrder.quantity,
          });
        }
      }

      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    // Demo store fallback
    const demoStore = getDemoStore();
    const order = demoStore.orders.find(
      (o) => o.checkout_request_id === checkoutRequestId
    );
    if (order && order.status === "pending") {
      order.status = isSuccess ? "paid" : "failed";
      order.mpesa_receipt = isSuccess ? mpesaReceipt : null;

      if (isSuccess) {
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

    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (err) {
    console.error("Daraja callback error:", err);
    return NextResponse.json(
      { ResultCode: 0, ResultDesc: "Processed with warning" },
      { status: 200 }
    );
  }
}
