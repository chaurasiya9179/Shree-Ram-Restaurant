import { DEFAULT_UNVERIFIED_SETTINGS } from "@/lib/constants";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type {
  GatewayCapabilities,
  MenuCategory,
  MenuItem,
  RestaurantSettings,
} from "@/types/domain";

export function getGatewayCapabilities(): GatewayCapabilities {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  const publicKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || "";
  const razorpayConfigured = Boolean(keyId && keySecret && publicKeyId);
  return {
    razorpayConfigured,
    razorpayPublicKeyId: razorpayConfigured ? publicKeyId : null,
  };
}

export async function getPublicStorefrontData(): Promise<{
  supabaseConfigured: boolean;
  settings: RestaurantSettings;
  categories: MenuCategory[];
  items: MenuItem[];
  gateway: GatewayCapabilities;
  loadError: string | null;
}> {
  const gateway = getGatewayCapabilities();
  if (!isSupabaseServerConfigured()) {
    return {
      supabaseConfigured: false,
      settings: DEFAULT_UNVERIFIED_SETTINGS,
      categories: [],
      items: [],
      gateway,
      loadError: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      supabaseConfigured: false,
      settings: DEFAULT_UNVERIFIED_SETTINGS,
      categories: [],
      items: [],
      gateway,
      loadError: null,
    };
  }

  try {
    const [settingsRes, categoriesRes, itemsRes] = await Promise.all([
      supabase
        .from("restaurant_settings")
        .select("*")
        .eq("singleton_key", "primary")
        .maybeSingle(),
      supabase
        .from("menu_categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
      supabase
        .from("menu_items")
        .select("*, category:menu_categories(id, name, slug)")
        .eq("is_available", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
    ]);

    const firstError = settingsRes.error || categoriesRes.error || itemsRes.error;
    if (firstError) {
      return {
        supabaseConfigured: true,
        settings: DEFAULT_UNVERIFIED_SETTINGS,
        categories: [],
        items: [],
        gateway,
        loadError: firstError.message,
      };
    }

    return {
      supabaseConfigured: true,
      settings: (settingsRes.data as RestaurantSettings | null) ?? DEFAULT_UNVERIFIED_SETTINGS,
      categories: (categoriesRes.data as MenuCategory[] | null) ?? [],
      items: (itemsRes.data as MenuItem[] | null) ?? [],
      gateway,
      loadError: null,
    };
  } catch (err) {
    return {
      supabaseConfigured: true,
      settings: DEFAULT_UNVERIFIED_SETTINGS,
      categories: [],
      items: [],
      gateway,
      loadError: err instanceof Error ? err.message : "Failed to load restaurant data.",
    };
  }
}

export async function getMenuItemBySlug(slug: string): Promise<{
  supabaseConfigured: boolean;
  item: MenuItem | null;
  settings: RestaurantSettings;
  relatedItems: MenuItem[];
}> {
  const storefront = await getPublicStorefrontData();
  const item = storefront.items.find((entry) => entry.slug === slug) ?? null;
  const relatedItems = item
    ? storefront.items
        .filter((entry) => entry.category_id === item.category_id && entry.id !== item.id)
        .slice(0, 3)
    : [];

  return {
    supabaseConfigured: storefront.supabaseConfigured,
    item,
    settings: storefront.settings,
    relatedItems,
  };
}
