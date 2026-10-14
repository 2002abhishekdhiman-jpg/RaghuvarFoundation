import { apiClient, type ApiEnvelope } from "@/lib/api-client";

/** Public Razorpay checkout — donor anonymous, auth nahi lagta. */

export interface CheckoutOrderInput {
  amount: number;
  donor_name: string;
  donor_email: string;
  donor_phone?: string;
  donation_type?: "one_time" | "monthly";
  cause_slug?: string;
  campaign_id?: number;
  anonymous?: boolean;
}

export interface CheckoutOrder {
  key_id: string;
  order_id: string;
  amount: number;
  currency: string;
  donation_number: string;
}

export interface VerifyInput {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

/** Razorpay checkout.js ko ek hi baar load karo. */
export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) return Promise.resolve(true);

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => reject(new Error("Failed to load Razorpay")));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error("Failed to load Razorpay"));
    document.body.appendChild(script);
  });
}

export const checkoutService = {
  createOrder(input: CheckoutOrderInput) {
    return apiClient<ApiEnvelope<CheckoutOrder>>("/checkout/order", {
      method: "POST",
      body: input,
      auth: false,
    });
  },

  verify(input: VerifyInput) {
    return apiClient<ApiEnvelope<{ donation_number: string }>>("/checkout/verify", {
      method: "POST",
      body: input,
      auth: false,
    });
  },
};
