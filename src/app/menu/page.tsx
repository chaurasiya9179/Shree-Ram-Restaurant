import React from "react";
import type { Metadata } from "next";
import { MenuExplorer } from "@/components/menu/MenuExplorer";
import { getPublicStorefrontData } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Royal Vegetarian Menu",
  description:
    "Browse verified Pure Vegetarian Indian courses in INR from Shree Ram Restaurant, Sector 38, Gurugram.",
};

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const { supabaseConfigured, settings, categories, items } =
    await getPublicStorefrontData();

  return (
    <MenuExplorer
      supabaseConfigured={supabaseConfigured}
      settings={settings}
      categories={categories}
      items={items}
      initialMode={params.mode}
    />
  );
}
