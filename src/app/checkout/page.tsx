import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getPublicStorefrontData } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Place a Dine-in, Takeaway, or Home Delivery order at Shree Ram Restaurant.",
};

export default async function CheckoutPage() {
  const supabase = await createSupabaseServerClient();

  const { supabaseConfigured, settings, gateway } =
    await getPublicStorefrontData();

  let user = null;
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  }

  return (
    <CheckoutClient
      supabaseConfigured={supabaseConfigured}
      settings={settings}
      gateway={gateway}
      user={user
        ? {
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name,
            phone: user.user_metadata?.phone,
          }
        : null}
    />
  );
}
