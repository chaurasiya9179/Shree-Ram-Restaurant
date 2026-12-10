import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .min(8, "Please enter a valid contact number")
  .max(20, "Contact number is too long")
  .regex(/^[+0-9\s()-]{8,20}$/, "Enter a valid phone number");

export const serviceModeSchema = z.enum(["dine_in", "takeaway", "delivery"]);

export const orderItemInputSchema = z.object({
  menuItemId: z.string().uuid("Invalid menu item ID"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(50, "Max 50 per item"),
  specialInstructions: z.string().trim().max(240).optional(),
});

export const createOrderSchema = z
  .object({
    serviceMode: serviceModeSchema,
    paymentMethod: z.enum(["pay_at_venue", "cash_on_delivery", "razorpay"]),
    customerName: z.string().trim().min(2, "Full name is required").max(100),
    customerPhone: phoneSchema,
    customerEmail: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .optional()
      .or(z.literal("")),
    customerUserId: z.string().uuid().optional().nullable(),
    tableNumber: z.string().trim().max(30).optional().or(z.literal("")),
    guestCount: z.number().int().min(1).max(30).optional().nullable(),
    pickupTimePreference: z.string().trim().max(60).optional().or(z.literal("")),
    deliveryAddress: z.string().trim().max(300).optional().or(z.literal("")),
    deliveryLandmark: z.string().trim().max(160).optional().or(z.literal("")),
    deliverySector: z.string().trim().max(120).optional().or(z.literal("")),
    notes: z.string().trim().max(400).optional().or(z.literal("")),
    items: z.array(orderItemInputSchema).min(1, "Your cart is empty"),
  })
  .superRefine((data, ctx) => {
    if (data.serviceMode === "delivery") {
      if (!data.deliveryAddress || data.deliveryAddress.trim().length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["deliveryAddress"],
          message: "Full delivery address is required for Home Delivery",
        });
      }
      if (!data.deliverySector || data.deliverySector.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["deliverySector"],
          message: "Sector / locality in Gurugram is required",
        });
      }
      if (data.paymentMethod === "pay_at_venue") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["paymentMethod"],
          message: "Pay at venue is only available for Dine-in and Takeaway",
        });
      }
    }
    if (data.serviceMode !== "delivery" && data.paymentMethod === "cash_on_delivery") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["paymentMethod"],
        message: "Cash on Delivery applies only to Home Delivery",
      });
    }
  });

export const createReservationSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(100),
  customerPhone: phoneSchema,
  customerEmail: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  customerUserId: z.string().uuid().optional().nullable(),
  partySize: z.number().int().min(1, "Minimum 1 guest").max(25, "For parties over 25, add a note"),
  reservationDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date"),
  reservationTime: z
    .string()
    .trim()
    .min(3, "Select a preferred dining time")
    .max(30),
  seatingPreference: z.string().trim().max(80).optional().or(z.literal("")),
  specialRequests: z.string().trim().max(400).optional().or(z.literal("")),
});

export const categoryUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Category name is required").max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  description: z.string().trim().max(260).optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const menuItemUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  categoryId: z.string().uuid("Select a valid category"),
  name: z.string().trim().min(2, "Dish name is required").max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  description: z.string().trim().max(600).optional().or(z.literal("")),
  priceInr: z.number().min(1, "Price in INR must be positive").max(100000),
  imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  isIllustrativeImage: z.boolean().default(true),
  spiceLevel: z.enum(["mild", "medium", "royal_spicy"]).default("medium"),
  isJainFriendly: z.boolean().default(false),
  isVegan: z.boolean().default(false),
  isGlutenFree: z.boolean().default(false),
  isSignature: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  prepTimeMins: z.number().int().min(1).max(240).optional().nullable(),
  servingSize: z.string().trim().max(80).optional().or(z.literal("")),
  allergens: z.string().trim().max(200).optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null));

export const operatingDaySchema = z.object({
  day: z.string().trim().min(3).max(20),
  open: z.string().trim().max(10).nullable(),
  close: z.string().trim().max(10).nullable(),
  closed: z.boolean(),
});

export const restaurantSettingsUpdateSchema = z.object({
  business_name: z.string().trim().min(2).max(120),
  cuisine_type: z.string().trim().min(2).max(80),
  city_area: z.string().trim().min(2).max(160),
  exact_address: optionalTrimmed(300),
  landmark: optionalTrimmed(160),
  phone: optionalTrimmed(30),
  whatsapp: optionalTrimmed(30),
  email: z
    .string()
    .trim()
    .email("Invalid email")
    .nullable()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v && v.length > 0 ? v : null)),
  opening_hours: z.array(operatingDaySchema).nullable().optional(),
  hours_note: optionalTrimmed(240),
  dine_in_enabled: z.boolean(),
  takeaway_enabled: z.boolean(),
  delivery_enabled: z.boolean(),
  delivery_fee_inr: z.number().min(0).max(5000).nullable().optional(),
  min_order_inr: z.number().min(0).max(50000).nullable().optional(),
  delivery_radius_km: z.number().min(0).max(100).nullable().optional(),
  delivery_notes: optionalTrimmed(300),
  accepting_orders: z.boolean(),
  accepting_reservations: z.boolean(),
  online_payment_enabled: z.boolean(),
  gst_percentage: z.number().min(0).max(28),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "out_for_delivery",
    "completed",
    "cancelled",
  ]),
});

export const reservationUpdateSchema = z.object({
  status: z.enum(["pending", "confirmed", "seated", "completed", "cancelled"]),
  assignedTable: optionalTrimmed(40),
});
