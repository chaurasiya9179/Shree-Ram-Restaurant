import React from "react";
import type { Metadata } from "next";
import { ReservationFormClient } from "@/components/reservations/ReservationFormClient";
import { getPublicStorefrontData } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reserve a Table",
  description:
    "Request a Pure Vegetarian Dine-in table reservation at Shree Ram Restaurant, Sector 38, Gurugram.",
};

export default async function ReservationsPage() {
  const supabase = await createSupabaseServerClient();

  const { supabaseConfigured, settings } = await getPublicStorefrontData();

  let user = null;
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-burgundy-700">
          Dine-in Hospitality · {settings.city_area}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy-950 sm:text-5xl">
          Reserve Your Royal Table
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-ink-700">
          Submit your preferred date, time, and party size. Table confirmations
          and assigned seating are managed directly by the Shree Ram Restaurant
          host team.
        </p>
      </div>

      <ReservationFormClient
        supabaseConfigured={supabaseConfigured}
        settings={settings}
        user={user
          ? {
              id: user.id,
              email: user.email,
              full_name: user.user_metadata?.full_name,
              phone: user.user_metadata?.phone,
            }
          : null}
      />
    </div>
  );
}
