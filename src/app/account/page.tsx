import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AccountClient } from "@/components/account/AccountClient";

export const metadata: Metadata = {
  title: "My Account",
};

export default async function AccountPage() {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    redirect("/auth/login?error=Supabase not configured");
  }

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?redirect=/account");
  }

  // Fetch user's orders and reservations (by email AND user_id for robustness)
  const [ordersRes, reservationsRes] = await Promise.all([
    supabase
      .from("orders")
      .select("*")
      .or(`customer_email.eq.${user.email},customer_user_id.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("reservations")
      .select("*")
      .or(`customer_email.eq.${user.email},customer_user_id.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  return (
    <AccountClient
      user={{
        id: user.id,
        email: user.email,
        user_metadata: user.user_metadata,
        created_at: user.created_at,
      }}
      orders={ordersRes.data ?? []}
      reservations={reservationsRes.data ?? []}
    />
  );
}