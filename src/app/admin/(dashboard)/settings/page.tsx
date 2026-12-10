import React from "react";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";
import { DEFAULT_UNVERIFIED_SETTINGS } from "@/lib/constants";
import { getGatewayCapabilities } from "@/lib/data";
import { requireAuthenticatedAdmin } from "@/lib/supabase/admin";
import type { RestaurantSettings } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) return null;

  const { data } = await auth.supabase
    .from("restaurant_settings")
    .select("*")
    .eq("singleton_key", "primary")
    .maybeSingle();

  return (
    <AdminSettingsClient
      initialSettings={
        (data as RestaurantSettings | null) ?? DEFAULT_UNVERIFIED_SETTINGS
      }
      gateway={getGatewayCapabilities()}
    />
  );
}
