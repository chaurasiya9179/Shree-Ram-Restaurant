import React from "react";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";
import { requireAuthenticatedAdmin } from "@/lib/supabase/admin";
import type { OrderRecord } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) return null;

  const { data } = await auth.supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false })
    .limit(200);

  return <AdminOrdersClient initialOrders={(data as OrderRecord[]) ?? []} />;
}
