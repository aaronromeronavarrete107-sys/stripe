export const dynamic = "force-dynamic";

import type { Stripe } from "stripe";
import { stripe } from "@/lib/stripe";
import { JSX } from "react";

export default async function ResultPage({
  searchParams,
}: {
  searchParams: Promise<{ payment_intent?: string }>;
}): Promise<JSX.Element> {

  // ✅ Obligatorio en Next 16
  const params = await searchParams;

  if (!params?.payment_intent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-xl shadow-md text-center">
          <h2 className="text-2xl font-bold mb-2">⚠️ No se encontró el pago</h2>
            <p className="text-gray-600">Completa un pago primero.</p>
        </div>
      </div>
    );
  }

  const paymentIntent: Stripe.PaymentIntent =
    await stripe.paymentIntents.retrieve(params.payment_intent);

  const amount = (paymentIntent.amount ?? 0) / 100;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-purple-200">
      <div className="bg-white p-10 rounded-2xl shadow-lg text-center max-w-md w-full">

        <div className="text-5xl mb-4">💜</div>

        <h1 className="text-3xl font-bold text-purple-600 mb-2">
          ¡Pago exitoso!
        </h1>

        <p className="text-gray-700 mb-6">
          Gracias por tu donación ✨
        </p>

        <div className="bg-gray-100 p-4 rounded-lg mb-4 text-left">
          <p><strong>Monto:</strong> ${amount}</p>
          <p><strong>Estado:</strong> {paymentIntent.status}</p>
          <p className="break-all text-sm text-gray-500 mt-2">
            ID: {paymentIntent.id}
          </p>
        </div>

        <a
          href="/"
          className="inline-block mt-4 bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-lg transition"
        >
          Volver al inicio
        </a>

      </div>
    </div>
  );
}
