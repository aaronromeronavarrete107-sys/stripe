"use server";

import type { Stripe } from "stripe";
import { headers } from "next/headers";
import { CURRENCY } from "@/config";
import { formatAmountForStripe } from "@/utils/stripe-helpers";
import { stripe } from "@/lib/stripe";

/* ============================= */
/* CHECKOUT SESSION (Hosted/Embedded) */
/* ============================= */

export async function createCheckoutSession(
  data: FormData,
): Promise<{ client_secret: string | null; url: string | null }> {

  const ui_mode = data.get(
    "uiMode",
  ) as Stripe.Checkout.SessionCreateParams.UiMode;

  const headersList = await headers();

  const origin =
    headersList.get("origin") ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000";

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    submit_type: "donate",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: CURRENCY,
          product_data: {
            name: "Custom amount donation",
          },
          unit_amount: formatAmountForStripe(
            Number(data.get("customDonation")),
            CURRENCY,
          ),
        },
      },
    ],
    ...(ui_mode === "hosted" && {
      success_url: `${origin}/donate-with-checkout/result?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/donate-with-checkout`,
    }),
    ...(ui_mode === "embedded" && {
      return_url: `${origin}/donate-with-embedded-checkout/result?session_id={CHECKOUT_SESSION_ID}`,
      redirect_on_completion: "always",
    }),
    ui_mode,
  });

  return {
    client_secret: checkoutSession.client_secret,
    url: checkoutSession.url,
  };
}

/* ============================= */
/* PAYMENT INTENT (Elements) */
/* ============================= */

export async function createPaymentIntent(
  data: FormData,
): Promise<{ client_secret: string }> {

  const paymentIntent: Stripe.PaymentIntent =
    await stripe.paymentIntents.create({
      amount: formatAmountForStripe(
        Number(data.get("customDonation")),
        CURRENCY,
      ),
      currency: CURRENCY,
      automatic_payment_methods: { enabled: true },
    });

  return { client_secret: paymentIntent.client_secret as string };
}
