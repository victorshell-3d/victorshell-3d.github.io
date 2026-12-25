import type { RazorpayOrderOptions, useRazorpay } from 'react-razorpay';
import type { RazorpayCheckoutOptions, RazorpayFailureResponse } from '../types/razorpay';

type RazorpayConstructor = ReturnType<typeof useRazorpay>['Razorpay'];

export interface TypedRazorpayInstance {
  on: (event: 'payment.failed', cb: (response: RazorpayFailureResponse) => void) => void;
  open: () => void;
}

/**
 * Isolated type adapter around `react-razorpay`'s `Razorpay` constructor.
 * `react-razorpay`'s bundled declaration requires `order_id` and `amount` even
 * for `subscription_id` checkouts and omits `razorpay_subscription_id` from
 * its success handler type, whereas at runtime it passes `options` directly
 * to `new window.Razorpay(options)`.
 */
export function createRazorpayCheckout(
  RazorpayCtor: RazorpayConstructor,
  options: RazorpayCheckoutOptions,
): TypedRazorpayInstance {
  const instance = new RazorpayCtor(options as unknown as RazorpayOrderOptions);
  return {
    on: (event, cb) => {
      instance.on(event, cb as unknown as Parameters<typeof instance.on>[1]);
    },
    open: () => {
      instance.open();
    },
  };
}
