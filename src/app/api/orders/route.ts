import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { createOrderSchema } from "@/lib/validation";
import { generateTrackingCode, normalizePhone } from "@/lib/format";
import { getGatewayCapabilities } from "@/lib/data";
import type { MenuItem, RestaurantSettings } from "@/types/domain";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid order details.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const serviceClient = createSupabaseServiceClient();
    if (!serviceClient) {
      return NextResponse.json(
        {
          error:
            "Order backend is not configured yet. Configure Supabase environment variables first.",
        },
        { status: 503 }
      );
    }

    const payload = parsed.data;

    // 1. Load live restaurant settings
    const { data: settingsData, error: settingsError } = await serviceClient
      .from("restaurant_settings")
      .select("*")
      .eq("singleton_key", "primary")
      .maybeSingle();

    if (settingsError || !settingsData) {
      return NextResponse.json(
        { error: "Unable to load restaurant settings." },
        { status: 500 }
      );
    }

    const settings = settingsData as RestaurantSettings;

    if (!settings.accepting_orders) {
      return NextResponse.json(
        { error: "Shree Ram Restaurant is not accepting orders right now." },
        { status: 409 }
      );
    }

    if (
      (payload.serviceMode === "dine_in" && !settings.dine_in_enabled) ||
      (payload.serviceMode === "takeaway" && !settings.takeaway_enabled) ||
      (payload.serviceMode === "delivery" && !settings.delivery_enabled)
    ) {
      return NextResponse.json(
        { error: "Selected service mode is currently disabled by the restaurant." },
        { status: 409 }
      );
    }

    // 2. Verify online payment availability strictly before creating order
    const gateway = getGatewayCapabilities();
    if (payload.paymentMethod === "razorpay") {
      if (!settings.online_payment_enabled || !gateway.razorpayConfigured) {
        return NextResponse.json(
          {
            error:
              "Online payment gateway is not configured yet. Choose Pay at Venue or Cash on Delivery.",
          },
          { status: 503 }
        );
      }
    }

    // 3. Authoritative price lookup from database (never trust client prices)
    const itemIds = Array.from(new Set(payload.items.map((item) => item.menuItemId)));
    const { data: dbItems, error: itemsError } = await serviceClient
      .from("menu_items")
      .select("*")
      .in("id", itemIds)
      .eq("is_available", true);

    if (itemsError) {
      return NextResponse.json({ error: itemsError.message }, { status: 500 });
    }

    const itemMap = new Map<string, MenuItem>();
    for (const row of (dbItems as MenuItem[] | null) ?? []) {
      itemMap.set(row.id, row);
    }

    const resolvedLines: Array<{
      menu_item_id: string;
      item_name: string;
      unit_price_inr: number;
      quantity: number;
      line_total_inr: number;
      special_instructions: string | null;
    }> = [];

    let subtotalInr = 0;

    for (const reqItem of payload.items) {
      const dbItem = itemMap.get(reqItem.menuItemId);
      if (!dbItem) {
        return NextResponse.json(
          {
            error:
              "One or more items in your cart are no longer available. Please refresh your menu.",
          },
          { status: 409 }
        );
      }
      const unitPrice = Number(dbItem.price_inr);
      const lineTotal = Math.round(unitPrice * reqItem.quantity * 100) / 100;
      subtotalInr += lineTotal;
      resolvedLines.push({
        menu_item_id: dbItem.id,
        item_name: dbItem.name,
        unit_price_inr: unitPrice,
        quantity: reqItem.quantity,
        line_total_inr: lineTotal,
        special_instructions: reqItem.specialInstructions?.trim() || null,
      });
    }

    subtotalInr = Math.round(subtotalInr * 100) / 100;

    if (
      payload.serviceMode === "delivery" &&
      settings.min_order_inr !== null &&
      subtotalInr < Number(settings.min_order_inr)
    ) {
      return NextResponse.json(
        {
          error: `Minimum order for Home Delivery is INR ${settings.min_order_inr}.`,
        },
        { status: 400 }
      );
    }

    const deliveryFeeInr =
      payload.serviceMode === "delivery" && settings.delivery_fee_inr !== null
        ? Number(settings.delivery_fee_inr)
        : 0;

    const gstRate = Number(settings.gst_percentage || 0);
    const taxInr = Math.round(((subtotalInr * gstRate) / 100) * 100) / 100;
    const totalInr = Math.round((subtotalInr + deliveryFeeInr + taxInr) * 100) / 100;

    const orderNumber = generateTrackingCode("SR");
    let gatewayOrderId: string | null = null;
    const paymentStatus =
      payload.paymentMethod === "razorpay" ? "awaiting_gateway" : "pending_offline";

    // 4. Create real Razorpay order only if gateway is configured & selected
    if (payload.paymentMethod === "razorpay") {
      const keyId = process.env.RAZORPAY_KEY_ID!;
      const keySecret = process.env.RAZORPAY_KEY_SECRET!;
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

      const rzRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: Math.round(totalInr * 100),
          currency: "INR",
          receipt: orderNumber,
          notes: {
            service_mode: payload.serviceMode,
            business: settings.business_name,
          },
        }),
      });

      if (!rzRes.ok) {
        return NextResponse.json(
          { error: "Payment gateway rejected order initialization. Please try again." },
          { status: 502 }
        );
      }

      const rzData = (await rzRes.json()) as { id?: string };
      if (!rzData.id) {
        return NextResponse.json(
          { error: "Invalid payment gateway order response." },
          { status: 502 }
        );
      }
      gatewayOrderId = rzData.id;
    }

    // 5. Persist order and order_items
    const { data: createdOrder, error: orderInsertError } = await serviceClient
      .from("orders")
      .insert({
        order_number: orderNumber,
        service_mode: payload.serviceMode,
        status: "pending",
        payment_method: payload.paymentMethod,
        payment_status: paymentStatus,
        gateway_order_id: gatewayOrderId,
        customer_name: payload.customerName.trim(),
        customer_phone: normalizePhone(payload.customerPhone),
        customer_email: payload.customerEmail?.trim() || null,
        customer_user_id: payload.customerUserId || null,
        table_number:
          payload.serviceMode === "dine_in"
            ? payload.tableNumber?.trim() || null
            : null,
        guest_count:
          payload.serviceMode === "dine_in" ? payload.guestCount ?? null : null,
        pickup_time_preference:
          payload.serviceMode === "takeaway"
            ? payload.pickupTimePreference?.trim() || null
            : null,
        delivery_address:
          payload.serviceMode === "delivery"
            ? payload.deliveryAddress?.trim() || null
            : null,
        delivery_landmark:
          payload.serviceMode === "delivery"
            ? payload.deliveryLandmark?.trim() || null
            : null,
        delivery_sector:
          payload.serviceMode === "delivery"
            ? payload.deliverySector?.trim() || null
            : null,
        notes: payload.notes?.trim() || null,
        subtotal_inr: subtotalInr,
        delivery_fee_inr: deliveryFeeInr,
        tax_inr: taxInr,
        total_inr: totalInr,
      })
      .select("*")
      .single();

    if (orderInsertError || !createdOrder) {
      return NextResponse.json(
        { error: orderInsertError?.message || "Failed to place order." },
        { status: 500 }
      );
    }

    const { error: lineError } = await serviceClient.from("order_items").insert(
      resolvedLines.map((line) => ({
        order_id: createdOrder.id,
        ...line,
      }))
    );

    if (lineError) {
      await serviceClient.from("orders").delete().eq("id", createdOrder.id);
      return NextResponse.json({ error: lineError.message }, { status: 500 });
    }

    return NextResponse.json(
      {
        order: createdOrder,
        razorpay:
          gatewayOrderId && gateway.razorpayPublicKeyId
            ? {
                keyId: gateway.razorpayPublicKeyId,
                orderId: gatewayOrderId,
                amountPaise: Math.round(totalInr * 100),
                currency: "INR",
              }
            : null,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unexpected error creating order.",
      },
      { status: 500 }
    );
  }
}
