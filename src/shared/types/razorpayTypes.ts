export interface RazorpayOrderResponse {
    id: string;
    amount: number;
    currency: string;
}

export interface RazorpaySuccessResponse {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

export interface RazorpayFailureResponse {
    error?: {
        code?: string;
        description?: string;
        source?: string;
        step?: string;
        reason?: string;
        metadata?: {
            order_id?: string;
            payment_id?: string;
        };
    };
}

export interface RazorpayCheckoutOptions {
    key: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    order_id: string;
    prefill?: {
        name?: string;
        contact?: string;
        email?: string;
    };
    handler: (response: RazorpaySuccessResponse) => void;
}

export interface RazorpayInstance {
    open: () => void;
    on: (
        event: "payment.failed",
        handler: (response: RazorpayFailureResponse) => void
    ) => void;
}


export function isRazorpayOrderResponse(
  value: unknown
): value is RazorpayOrderResponse {
  if (typeof value !== "object" || value === null) return false;

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "amount" in value &&
    typeof value.amount === "number" &&
    "currency" in value &&
    typeof value.currency === "string"
  );
}