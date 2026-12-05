export type MpesaType = "till" | "paybill";
export type OrderStatus = "pending" | "paid" | "failed";

export interface Shop {
  id: string;
  owner_id: string | null;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  instagram_handle: string | null;
  tiktok_handle: string | null;
  whatsapp_number: string;
  mpesa_shortcode: string;
  mpesa_type: MpesaType;
  logo_url: string | null;
  is_verified: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  shop_id: string;
  name: string;
  description: string;
  price_kes: number;
  category: string;
  image_url: string;
  stock_count: number;
  in_stock: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  order_code: string;
  shop_id: string;
  product_id: string;
  quantity: number;
  customer_name: string;
  customer_phone: string;
  delivery_zone: string;
  delivery_notes: string | null;
  amount_kes: number;
  checkout_request_id: string | null;
  mpesa_receipt: string | null;
  status: OrderStatus;
  created_at: string;
}

export interface OrderWithProduct extends Order {
  product_name: string;
  product_image_url?: string;
}
