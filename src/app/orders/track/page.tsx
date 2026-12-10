import React from "react";
import type { Metadata } from "next";
import { OrderTrackerClient } from "@/components/orders/OrderTrackerClient";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Verify your Shree Ram Restaurant order status securely.",
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-burgundy-700">
          Live Kitchen Status
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy-950 sm:text-5xl">
          Track Your Order
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-ink-700">
          Enter your order reference code and the contact phone used during
          checkout.
        </p>
      </div>

      <OrderTrackerClient initialCode={params.code ?? ""} />
    </div>
  );
}
