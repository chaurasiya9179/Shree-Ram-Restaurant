import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { normalizePhone } from "@/lib/format";

const trackSchema = z.object({
  orderNumber: z.string().trim().min(4).max(30),
  customerPhone: z.string().trim().min(6).max(20),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = trackSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Provide both your Order Number and Contact Phone." },
        { status: 400 }
      );
    }

    const serviceClient = createSupabaseServiceClient();
    if (!serviceClient) {
      return NextResponse.json(
        { error: "Order tracking backend is not configured yet." },
        { status: 503 }
      );
    }

    const orderNumber = parsed.data.orderNumber.toUpperCase();
    const inputDigits = normalizePhone(parsed.data.customerPhone).replace(/\D/g, "");
    const last10 = inputDigits.slice(-10);

    const { data: order, error } = await serviceClient
      .from("orders")
      .select(
        "id, order_number, service_mode, status, payment_method, payment_status, customer_name, customer_phone, table_number, pickup_time_preference, delivery_sector, subtotal_inr, delivery_fee_inr, tax_inr, total_inr, created_at, updated_at, order_items(id, item_name, unit_price_inr, quantity, line_total_inr)"
      )
      .eq("order_number", orderNumber)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!order) {
      return NextResponse.json(
        { error: "No matching order found. Check your order code and phone." },
        { status: 404 }
      );
    }

    const storedDigits = String(order.customer_phone).replace(/\D/g, "");
    const phoneMatches =
      storedDigits === inputDigits ||
      (last10.length >= 8 && storedDigits.endsWith(last10));

    if (!phoneMatches) {
      return NextResponse.json(
        { error: "No matching order found. Check your order code and phone." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      order: {
        ...order,
        customer_phone: undefined,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to track order.",
      },
      { status: 500 }
    );
  }
}
