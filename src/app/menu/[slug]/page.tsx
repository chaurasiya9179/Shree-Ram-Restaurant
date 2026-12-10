import React from "react";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/menu/ProductDetailClient";
import { getMenuItemBySlug } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function MenuItemDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { item, settings, relatedItems } = await getMenuItemBySlug(slug);

  if (!item) {
    notFound();
  }

  return (
    <ProductDetailClient
      item={item}
      settings={settings}
      relatedItems={relatedItems}
    />
  );
}
