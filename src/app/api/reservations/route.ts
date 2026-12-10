import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { createReservationSchema } from "@/lib/validation";
import { generateTrackingCode, normalizePhone } from "@/lib/format";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createReservationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Invalid reservation details.",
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
            "Reservation backend is not configured yet. Configure Supabase environment variables first.",
        },
        { status: 503 }
      );
    }

    const { data: settings } = await serviceClient
      .from("restaurant_settings")
      .select("accepting_reservations, dine_in_enabled")
      .eq("singleton_key", "primary")
      .maybeSingle();

    if (
      settings &&
      (!settings.dine_in_enabled || !settings.accepting_reservations)
    ) {
      return NextResponse.json(
        {
          error:
            "Dine-in table reservations are currently paused by the restaurant.",
        },
        { status: 409 }
      );
    }

    const data = parsed.data;
    const reservationCode = generateTrackingCode("RES");

    const { data: reservation, error } = await serviceClient
      .from("reservations")
      .insert({
        reservation_code: reservationCode,
        customer_name: data.customerName.trim(),
        customer_phone: normalizePhone(data.customerPhone),
        customer_email: data.customerEmail?.trim() || null,
        customer_user_id: data.customerUserId || null,
        party_size: data.partySize,
        reservation_date: data.reservationDate,
        reservation_time: data.reservationTime.trim(),
        seating_preference: data.seatingPreference?.trim() || null,
        special_requests: data.specialRequests?.trim() || null,
        status: "pending",
      })
      .select("id, reservation_code, party_size, reservation_date, reservation_time, status")
      .single();

    if (error || !reservation) {
      return NextResponse.json(
        { error: error?.message || "Could not create reservation." },
        { status: 500 }
      );
    }

    return NextResponse.json({ reservation }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected reservation error.",
      },
      { status: 500 }
    );
  }
}
