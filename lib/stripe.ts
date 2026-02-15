import "server-only";

import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  // https://github.com/stripe/stripe-node#configuration
  apiVersion: "2026-01-28.clover",
  appInfo: {
    name: "app2",
    url: "https://nextjs-with-stripe-typescript-demo.vercel.app",
  },
});