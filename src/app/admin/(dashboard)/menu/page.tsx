import React from "react";
import { AdminMenuClient } from "@/components/admin/AdminMenuClient";
import { requireAuthenticatedAdmin } from "@/lib/supabase/admin";
import type { MenuCategory, MenuItem } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function AdminMenuPage() {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) return null;

  const [catRes, itemRes] = await Promise.all([
    auth.supabase
      .from("menu_categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    auth.supabase
      .from("menu_items")
      .select("*, category:menu_categories(id, name, slug)")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  return (
    <AdminMenuClient
      initialCategories={(catRes.data as MenuCategory[]) ?? []}
      initialItems={(itemRes.data as MenuItem[]) ?? []}
    />
  );
}
