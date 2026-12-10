export type ServiceMode = "dine_in" | "takeaway" | "delivery";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "cancelled";

export type PaymentStatus =
  | "pending_offline"
  | "awaiting_gateway"
  | "paid"
  | "failed"
  | "refunded";

export type PaymentMethod = "pay_at_venue" | "cash_on_delivery" | "razorpay";

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "seated"
  | "completed"
  | "cancelled";

export type SpiceLevel = "mild" | "medium" | "royal_spicy";

export interface OperatingDayHours {
  day: string;
  open: string | null;
  close: string | null;
  closed: boolean;
}

export interface RestaurantSettings {
  id: string;
  business_name: string;
  cuisine_type: string;
  city_area: string;
  exact_address: string | null;
  landmark: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  opening_hours: OperatingDayHours[] | null;
  hours_note: string | null;
  currency: "INR";
  dine_in_enabled: boolean;
  takeaway_enabled: boolean;
  delivery_enabled: boolean;
  delivery_fee_inr: number | null;
  min_order_inr: number | null;
  delivery_radius_km: number | null;
  delivery_notes: string | null;
  accepting_orders: boolean;
  accepting_reservations: boolean;
  online_payment_enabled: boolean;
  gst_percentage: number;
  updated_at: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  price_inr: number;
  image_url: string | null;
  is_illustrative_image: boolean;
  spice_level: SpiceLevel;
  is_jain_friendly: boolean;
  is_vegan: boolean;
  is_gluten_free: boolean;
  is_signature: boolean;
  is_available: boolean;
  prep_time_mins: number | null;
  serving_size: string | null;
  allergens: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category?: Pick<MenuCategory, "id" | "name" | "slug">;
}

export interface CartItem {
  menuItemId: string;
  slug: string;
  name: string;
  priceInr: number;
  quantity: number;
  imageUrl: string | null;
  isIllustrativeImage: boolean;
  specialInstructions?: string;
}

export interface OrderItemRecord {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_name: string;
  unit_price_inr: number;
  quantity: number;
  line_total_inr: number;
  special_instructions: string | null;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  service_mode: ServiceMode;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  gateway_order_id: string | null;
  gateway_payment_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  customer_user_id: string | null;
  table_number: string | null;
  guest_count: number | null;
  pickup_time_preference: string | null;
  delivery_address: string | null;
  delivery_landmark: string | null;
  delivery_sector: string | null;
  notes: string | null;
  subtotal_inr: number;
  delivery_fee_inr: number;
  tax_inr: number;
  total_inr: number;
  created_at: string;
  updated_at: string;
  order_items?: OrderItemRecord[];
}

export interface ReservationRecord {
  id: string;
  reservation_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  customer_user_id: string | null;
  party_size: number;
  reservation_date: string;
  reservation_time: string;
  seating_preference: string | null;
  special_requests: string | null;
  status: ReservationStatus;
  assigned_table: string | null;
  created_at: string;
  updated_at: string;
}

export interface GatewayCapabilities {
  razorpayConfigured: boolean;
  razorpayPublicKeyId: string | null;
}
