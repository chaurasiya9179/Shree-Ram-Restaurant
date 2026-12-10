import { NextResponse } from "next/server";
import { requireAuthenticatedAdmin } from "@/lib/supabase/admin";
import { restaurantSettingsUpdateSchema } from "@/lib/validation";
import { getGatewayCapabilities } from "@/lib/data";

export async function GET() {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data, error } = await auth.supabase
    .from("restaurant_settings")
    .select("*")
    .eq("singleton_key", "primary")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    settings: data,
    gateway: getGatewayCapabilities(),
  });
}

export async function PUT(request: Request) {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const parsed = restaurantSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid settings payload.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const gateway = getGatewayCapabilities();
  const onlineEnabled =
    parsed.data.online_payment_enabled && gateway.razorpayConfigured;

  const { data, error } = await auth.supabase
    .from("restaurant_settings")
    .update({
      ...parsed.data,
      online_payment_enabled: onlineEnabled,
    })
    .eq("singleton_key", "primary")
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    settings: data,
    gateway,
  });
}
