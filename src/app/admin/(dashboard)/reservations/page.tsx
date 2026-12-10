import React from "react";
import { AdminReservationsClient } from "@/components/admin/AdminReservationsClient";
import { requireAuthenticatedAdmin } from "@/lib/supabase/admin";
import type { ReservationRecord } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function AdminReservationsPage() {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) return null;

  const { data } = await auth.supabase
    .from("reservations")
    .select("*")
    .order("reservation_date", { ascending: true })
    .order("reservation_time", { ascending: true })
    .limit(200);

  return (
    <AdminReservationsClient
      initialReservations={(data as ReservationRecord[]) ?? []}
    />
  );
}
