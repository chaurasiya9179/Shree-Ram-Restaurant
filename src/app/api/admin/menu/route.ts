import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedAdmin } from "@/lib/supabase/admin";
import { categoryUpsertSchema, menuItemUpsertSchema } from "@/lib/validation";

export async function GET() {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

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

  if (catRes.error || itemRes.error) {
    return NextResponse.json(
      { error: catRes.error?.message || itemRes.error?.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    categories: catRes.data ?? [],
    items: itemRes.data ?? [],
  });
}

export async function POST(request: Request) {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    kind?: "category" | "item";
    payload?: unknown;
  };

  if (body.kind === "category") {
    const parsed = categoryUpsertSchema.safeParse(body.payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data." },
        { status: 400 }
      );
    }

    const p = parsed.data;
    const row = {
      name: p.name,
      slug: p.slug,
      description: p.description || null,
      sort_order: p.sortOrder,
      is_active: p.isActive,
    };

    const query = p.id
      ? auth.supabase
          .from("menu_categories")
          .update(row)
          .eq("id", p.id)
          .select("*")
          .single()
      : auth.supabase.from("menu_categories").insert(row).select("*").single();

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ category: data });
  }

  if (body.kind === "item") {
    const parsed = menuItemUpsertSchema.safeParse(body.payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid dish details." },
        { status: 400 }
      );
    }

    const p = parsed.data;
    const row = {
      category_id: p.categoryId,
      name: p.name,
      slug: p.slug,
      description: p.description || null,
      price_inr: p.priceInr,
      image_url: p.imageUrl || null,
      is_illustrative_image: p.isIllustrativeImage,
      spice_level: p.spiceLevel,
      is_jain_friendly: p.isJainFriendly,
      is_vegan: p.isVegan,
      is_gluten_free: p.isGlutenFree,
      is_signature: p.isSignature,
      is_available: p.isAvailable,
      prep_time_mins: p.prepTimeMins ?? null,
      serving_size: p.servingSize || null,
      allergens: p.allergens || null,
      sort_order: p.sortOrder,
    };

    const query = p.id
      ? auth.supabase
          .from("menu_items")
          .update(row)
          .eq("id", p.id)
          .select("*, category:menu_categories(id, name, slug)")
          .single()
      : auth.supabase
          .from("menu_items")
          .insert(row)
          .select("*, category:menu_categories(id, name, slug)")
          .single();

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ item: data });
  }

  return NextResponse.json({ error: "Unsupported operation." }, { status: 400 });
}

const deleteSchema = z.object({
  kind: z.enum(["category", "item"]),
  id: z.string().uuid(),
});

export async function DELETE(request: Request) {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid delete payload." }, { status: 400 });
  }

  const table =
    parsed.data.kind === "category" ? "menu_categories" : "menu_items";
  const { error } = await auth.supabase
    .from(table)
    .delete()
    .eq("id", parsed.data.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
