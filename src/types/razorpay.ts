export interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_signature: string;
  razorpay_order_id?: string;
  razorpay_subscription_id?: string;
}

export interface RazorpayFailureResponse {
  error: {
    code?: string;
    description: string;
    field?: string;
    source?: string;
    step?: string;
    reason?: string;
    metadata?: {
      payment_id?: string;
      order_id?: string;
    };
  };
}

interface RazorpayBaseCheckoutOptions {
  key: string;
  name: string;
  description?: string;
  handler: (response: RazorpaySuccessResponse) => Promise<void> | void;
  theme?: {
    color?: string;
    backdrop_color?: string;
    hide_topbar?: boolean;
  };
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  modal?: {
    backdropclose?: boolean;
    escape?: boolean;
    handleback?: boolean;
    confirm_close?: boolean;
    ondismiss?: () => void;
    animation?: boolean;
  };
}

export interface RazorpayOrderCheckoutOptions extends RazorpayBaseCheckoutOptions {
  order_id: string;
  amount: number;
  currency: string;
  subscription_id?: never;
}

export interface RazorpaySubscriptionCheckoutOptions extends RazorpayBaseCheckoutOptions {
  subscription_id: string;
  currency?: string;
  order_id?: never;
  amount?: never;
}

/**
 * Discriminated union supporting both order-based and subscription-based
 * Razorpay checkouts.
 */
export type RazorpayCheckoutOptions =
  | RazorpayOrderCheckoutOptions
  | RazorpaySubscriptionCheckoutOptions;
