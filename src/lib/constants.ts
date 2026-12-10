import type { RestaurantSettings } from "@/types/domain";

export const CONFIRMED_BUSINESS = {
  name: "Shree Ram Restaurant",
  cuisineType: "Pure Vegetarian",
  designTheme: "Royal Indian Luxury",
  cityArea: "Sector 38, Gurugram, Haryana, India",
  currency: "INR" as const,
  currencySymbol: "₹",
  services: ["Dine-in", "Takeaway", "Home Delivery"] as const,
};

export const DEFAULT_UNVERIFIED_SETTINGS: RestaurantSettings = {
  id: "default-unverified",
  business_name: CONFIRMED_BUSINESS.name,
  cuisine_type: CONFIRMED_BUSINESS.cuisineType,
  city_area: CONFIRMED_BUSINESS.cityArea,
  exact_address: null,
  landmark: null,
  phone: null,
  whatsapp: null,
  email: null,
  opening_hours: null,
  hours_note: null,
  currency: "INR",
  dine_in_enabled: true,
  takeaway_enabled: true,
  delivery_enabled: true,
  delivery_fee_inr: null,
  min_order_inr: null,
  delivery_radius_km: null,
  delivery_notes: null,
  accepting_orders: true,
  accepting_reservations: true,
  online_payment_enabled: false,
  gst_percentage: 0,
  updated_at: new Date(0).toISOString(),
};

export interface IllustrativeShowcaseItem {
  id: string;
  title: string;
  categoryLabel: string;
  caption: string;
  imagePath: string;
}

/**
 * Temporary AI-generated illustrative visuals for Pure Vegetarian Royal Indian presentation.
 * Strictly labeled as illustrative previews—no prices or fake menu claims.
 */
export const ILLUSTRATIVE_SHOWCASE_ITEMS: IllustrativeShowcaseItem[] = [
  {
    id: "royal-thali",
    title: "Royal Vegetarian Thali Presentation",
    categoryLabel: "Thalis & Feasts",
    caption: "Illustrative visual: artisanal brass katori service with seasonal pure vegetarian preparations.",
    imagePath: "/images/hero-royal-thali.svg",
  },
  {
    id: "paneer-royal",
    title: "Velvet Saffron Paneer",
    categoryLabel: "Royal Curries",
    caption: "Illustrative visual: slow-simmered cottage cheese delicacy finished with Kashmiri saffron.",
    imagePath: "/images/dish-paneer-royal.svg",
  },
  {
    id: "dum-biryani",
    title: "Handi Subz Dum Biryani",
    categoryLabel: "Biryani & Rice",
    caption: "Illustrative visual: fragrant long-grain saffron basmati sealed in a traditional handi.",
    imagePath: "/images/dish-biryani-veg.svg",
  },
  {
    id: "tandoori-platter",
    title: "Charcoal Tandoori Platter",
    categoryLabel: "Royal Starters",
    caption: "Illustrative visual: smoky vegetarian kebabs and paneer tikka with mint chutney.",
    imagePath: "/images/dish-tandoori-platter.svg",
  },
  {
    id: "sweets-royale",
    title: "Saffron & Pistachio Mithai",
    categoryLabel: "Traditional Sweets",
    caption: "Illustrative visual: warm gulab jamun and chilled saffron rasmalai in hammered brass.",
    imagePath: "/images/dish-sweets-royale.svg",
  },
];

export const ORDER_STATUS_META = {
  pending: { label: "Pending Review", tone: "bg-gold-100 text-gold-900 border-gold-400" },
  confirmed: { label: "Confirmed", tone: "bg-emerald-50 text-emerald-900 border-emerald-300" },
  preparing: { label: "In Royal Kitchen", tone: "bg-amber-50 text-amber-900 border-amber-300" },
  ready: { label: "Ready", tone: "bg-sky-50 text-sky-900 border-sky-300" },
  out_for_delivery: { label: "Out for Delivery", tone: "bg-indigo-50 text-indigo-900 border-indigo-300" },
  completed: { label: "Completed", tone: "bg-emerald-100 text-emerald-950 border-emerald-400" },
  cancelled: { label: "Cancelled", tone: "bg-rose-50 text-rose-900 border-rose-300" },
} as const;

export const RESERVATION_STATUS_META = {
  pending: { label: "Awaiting Confirmation", tone: "bg-gold-100 text-gold-900 border-gold-400" },
  confirmed: { label: "Confirmed", tone: "bg-emerald-50 text-emerald-900 border-emerald-300" },
  seated: { label: "Seated", tone: "bg-sky-50 text-sky-900 border-sky-300" },
  completed: { label: "Completed", tone: "bg-emerald-100 text-emerald-950 border-emerald-400" },
  cancelled: { label: "Cancelled", tone: "bg-rose-50 text-rose-900 border-rose-300" },
} as const;

export const SPICE_LEVEL_LABELS = {
  mild: "Gentle & Aromatic",
  medium: "Balanced Spices",
  royal_spicy: "Robust & Fiery",
} as const;

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
