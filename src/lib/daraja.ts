import { z } from "zod";

/**
 * Normalizes Kenyan mobile phone inputs (07XX, 01XX, +2547XX, 2541XX, 7XX, 1XX)
 * into Safaricom Daraja canonical format: 2547XXXXXXXX or 2541XXXXXXXX.
 */
export function normalizeKenyanPhone(input: string): string {
  const cleaned = input.replace(/[\s\-()]/g, "").replace(/^\+/, "");

  if (/^254[17]\d{8}$/.test(cleaned)) {
    return cleaned;
  }
  if (/^0[17]\d{8}$/.test(cleaned)) {
    return `254${cleaned.slice(1)}`;
  }
  if (/^[17]\d{8}$/.test(cleaned)) {
    return `254${cleaned}`;
  }

  throw new Error(
    "Enter a valid Kenyan mobile number (e.g. 0712 345 678 or 0110 123 456)."
  );
}

export function isValidKenyanPhone(input: string): boolean {
  try {
    normalizeKenyanPhone(input);
    return true;
  } catch {
    return false;
  }
}

export const kenyanPhoneSchema = z
  .string()
  .trim()
  .min(9, "Phone number is too short")
  .max(16, "Phone number is too long")
  .refine((val) => isValidKenyanPhone(val), {
    message:
      "Enter a valid Kenyan Safaricom/mobile number (07XX, 01XX, or 2547XX).",
  })
  .transform((val) => normalizeKenyanPhone(val));

export function isDarajaDemoMode(): boolean {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return true;
  }
  const key = process.env.DARAJA_CONSUMER_KEY;
  const secret = process.env.DARAJA_CONSUMER_SECRET;
  const passkey = process.env.DARAJA_PASSKEY;
  return (
    !key ||
    !secret ||
    !passkey ||
    key.includes("your-daraja") ||
    secret.includes("your-daraja")
  );
}

export function getDarajaBaseUrl(): string {
  return process.env.DARAJA_ENV === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";
}

/**
 * Generates Daraja timestamp in EAT (Africa/Nairobi, UTC+3): YYYYMMDDHHmmss
 */
export function getDarajaTimestamp(date = new Date()): string {
  const nairobiDate = new Date(
    date.toLocaleString("en-US", { timeZone: "Africa/Nairobi" })
  );
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = nairobiDate.getFullYear();
  const mm = pad(nairobiDate.getMonth() + 1);
  const dd = pad(nairobiDate.getDate());
  const hh = pad(nairobiDate.getHours());
  const min = pad(nairobiDate.getMinutes());
  const ss = pad(nairobiDate.getSeconds());
  return `${yyyy}${mm}${dd}${hh}${min}${ss}`;
}

export function generateDarajaPassword(
  shortcode: string,
  passkey: string,
  timestamp: string
): string {
  return Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");
}

export async function getDarajaAccessToken(): Promise<string> {
  const consumerKey = process.env.DARAJA_CONSUMER_KEY;
  const consumerSecret = process.env.DARAJA_CONSUMER_SECRET;

  if (!consumerKey || !consumerSecret) {
    throw new Error("Missing Safaricom Daraja consumer credentials.");
  }

  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString(
    "base64"
  );
  const res = await fetch(
    `${getDarajaBaseUrl()}/oauth/v1/generate?grant_type=client_credentials`,
    {
      method: "GET",
      headers: {
        Authorization: `Basic ${auth}`,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Daraja OAuth failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error("Daraja OAuth response missing access_token.");
  }
  return data.access_token;
}

export interface StkPushRequestParams {
  phone: string; // normalized 2547XXXXXXXX
  amountKes: number;
  orderCode: string;
  shopName: string;
  shortcode?: string;
  mpesaType?: "till" | "paybill";
}

export interface StkPushResponse {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
  isDemo: boolean;
}

export async function initiateStkPush(
  params: StkPushRequestParams
): Promise<StkPushResponse> {
  const normalizedPhone = normalizeKenyanPhone(params.phone);
  const amount = Math.max(1, Math.round(params.amountKes));

  if (isDarajaDemoMode()) {
    const suffix = Math.random().toString(36).slice(2, 10).toUpperCase();
    return {
      MerchantRequestID: `demo_MR_${suffix}`,
      CheckoutRequestID: `demo_CO_${Date.now()}_${suffix}`,
      ResponseCode: "0",
      ResponseDescription: "Success. Request accepted for processing",
      CustomerMessage: "Success. Request accepted for processing",
      isDemo: true,
    };
  }

  const businessShortCode =
    process.env.DARAJA_SHORTCODE || params.shortcode || "174379";
  const passkey = process.env.DARAJA_PASSKEY!;
  const timestamp = getDarajaTimestamp();
  const password = generateDarajaPassword(
    businessShortCode,
    passkey,
    timestamp
  );
  const accessToken = await getDarajaAccessToken();

  const transactionType =
    params.mpesaType === "till"
      ? "CustomerBuyGoodsOnline"
      : "CustomerPayBillOnline";

  const callbackUrl =
    process.env.DARAJA_CALLBACK_URL ||
    `${process.env.NEXT_PUBLIC_APP_URL || "https://biopay.co.ke"}/api/mpesa/callback`;

  const payload = {
    BusinessShortCode: businessShortCode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: transactionType,
    Amount: amount,
    PartyA: normalizedPhone,
    PartyB: params.shortcode || businessShortCode,
    PhoneNumber: normalizedPhone,
    CallBackURL: callbackUrl,
    AccountReference: params.orderCode.slice(0, 12),
    TransactionDesc: `BioPay ${params.shopName}`.slice(0, 13),
  };

  const res = await fetch(
    `${getDarajaBaseUrl()}/mpesa/stkpush/v1/processrequest`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = (await res.json()) as Partial<StkPushResponse> & {
    errorMessage?: string;
  };

  if (!res.ok || data.ResponseCode !== "0" || !data.CheckoutRequestID) {
    throw new Error(
      data.errorMessage ||
        data.ResponseDescription ||
        "Safaricom STK Push request was rejected."
    );
  }

  return {
    MerchantRequestID: data.MerchantRequestID || "",
    CheckoutRequestID: data.CheckoutRequestID,
    ResponseCode: data.ResponseCode,
    ResponseDescription: data.ResponseDescription || "Accepted",
    CustomerMessage:
      data.CustomerMessage || "Check your phone to enter your M-Pesa PIN.",
    isDemo: false,
  };
}
